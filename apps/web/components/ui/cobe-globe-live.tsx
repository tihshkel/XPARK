"use client"

import { useCallback, useEffect, useRef, type CSSProperties } from "react"
import createGlobe from "cobe"
import { cn } from "@/lib/utils"

export type LiveMarker = {
  id: string
  location: [number, number]
  label?: string
}

export type GlobeLiveProps = {
  markers?: LiveMarker[]
  className?: string
  speed?: number
  /** Путь к лого на метках (по умолчанию `/logo-xpark.svg`) */
  markerLogoSrc?: string
}

/** Демо-точки: города с площадками XPARK (координаты условные для визуализации) */
export const defaultParkingGlobeMarkers: LiveMarker[] = [
  { id: "msq", label: "Минск", location: [53.9, 27.57] },
  { id: "waw", label: "Варшава", location: [52.23, 21.01] },
  { id: "ber", label: "Берлин", location: [52.52, 13.41] },
  { id: "par", label: "Париж", location: [48.86, 2.35] },
  { id: "lon", label: "Лондон", location: [51.51, -0.13] },
  { id: "dxb", label: "Дубай", location: [25.2, 55.27] },
  { id: "sin", label: "Сингапур", location: [1.35, 103.82] },
  { id: "tyo", label: "Токио", location: [35.68, 139.65] },
  { id: "syd", label: "Сидней", location: [-33.87, 151.21] },
  { id: "nyc", label: "Нью-Йорк", location: [40.71, -74.01] },
  { id: "sfo", label: "Сан-Франциско", location: [37.78, -122.44] },
  { id: "gru", label: "Сан-Паулу", location: [-23.55, -46.63] },
]

export const GlobeLive = ({
  markers = defaultParkingGlobeMarkers,
  className,
  speed = 0.003,
  markerLogoSrc = "/logo-xpark.svg",
}: GlobeLiveProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerInteracting = useRef<{ x: number; y: number } | null>(null)
  const dragOffset = useRef({ phi: 0, theta: 0 })
  const phiOffsetRef = useRef(0)
  const thetaOffsetRef = useRef(0)
  const isPausedRef = useRef(false)

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerInteracting.current = { x: e.clientX, y: e.clientY }
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing"
    isPausedRef.current = true
  }, [])

  const handlePointerUp = useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi
      thetaOffsetRef.current += dragOffset.current.theta
      dragOffset.current = { phi: 0, theta: 0 }
    }
    pointerInteracting.current = null
    if (canvasRef.current) canvasRef.current.style.cursor = "grab"
    isPausedRef.current = false
  }, [])

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (pointerInteracting.current !== null) {
        dragOffset.current = {
          phi: (e.clientX - pointerInteracting.current.x) / 300,
          theta: (e.clientY - pointerInteracting.current.y) / 1000,
        }
      }
    }
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerup", handlePointerUp, { passive: true })
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [handlePointerUp])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let globe: ReturnType<typeof createGlobe> | null = null
    let raf = 0
    let phi = 0
    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const cleanup = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      globe?.destroy()
      globe = null
    }

    const tick = () => {
      if (!globe) return
      if (!isPausedRef.current && !reduceMotion) phi += speed
      globe.update({
        phi: phi + phiOffsetRef.current + dragOffset.current.phi,
        theta: 0.2 + thetaOffsetRef.current + dragOffset.current.theta,
      })
      raf = requestAnimationFrame(tick)
    }

    const init = () => {
      const width = canvas.offsetWidth
      if (width === 0 || globe) return

      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width,
        height: width,
        phi: 0,
        theta: 0.2,
        dark: 0,
        diffuse: 1.5,
        mapSamples: 16000,
        mapBrightness: 10,
        baseColor: [0.95, 0.95, 0.95],
        /** Совпадает с картой — точки на сфере почти не видны, метки — DOM с лого */
        markerColor: [0.95, 0.95, 0.95],
        glowColor: [0.94, 0.93, 0.91],
        markerElevation: 0.01,
        markers: markers.map((m) => ({
          location: m.location,
          size: 0.004,
          id: m.id,
        })),
        arcs: [],
        arcColor: [0.9, 0.3, 0.3],
        arcWidth: 0.5,
        arcHeight: 0.25,
        opacity: 0.72,
      })

      tick()
      requestAnimationFrame(() => {
        canvas.style.opacity = "1"
      })
    }

    let ro: ResizeObserver | null = null
    if (canvas.offsetWidth > 0) {
      init()
    } else {
      ro = new ResizeObserver((entries) => {
        if (entries[0]?.contentRect.width > 0) {
          ro?.disconnect()
          ro = null
          init()
        }
      })
      ro.observe(canvas)
    }

    return () => {
      ro?.disconnect()
      cleanup()
    }
  }, [markers, speed])

  return (
    <div className={cn("relative aspect-square max-w-full select-none", className)}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerUp}
        aria-label="Интерактивный глобус: перетащите, чтобы повернуть. Метки с логотипом XPARK — города с парковками."
        role="img"
        className="size-full touch-none rounded-full"
        style={{
          width: "100%",
          height: "100%",
          cursor: "grab",
          opacity: 0,
          transition: "opacity 1s ease",
        }}
      />
      {markers.map((m) => (
        <div
          key={m.id}
          title={m.label}
          className="pointer-events-none"
          style={
            {
              position: "absolute",
              positionAnchor: `--cobe-${m.id}`,
              bottom: "anchor(top)",
              left: "anchor(center)",
              translate: "-50% -4px",
              opacity: `var(--cobe-visible-${m.id}, 0)`,
              filter: `blur(calc((1 - var(--cobe-visible-${m.id}, 0)) * 5px))`,
              transition: "opacity 0.3s ease, filter 0.3s ease",
            } as CSSProperties
          }
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-zinc-950 shadow-md ring-2 ring-white/25 dark:ring-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element -- статичный SVG из public */}
            <img
              src={markerLogoSrc}
              alt=""
              className="size-5 object-contain"
              draggable={false}
            />
          </span>
        </div>
      ))}
    </div>
  )
}
