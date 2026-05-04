"use client"

import { useMemo } from "react"
import QRCode from "react-qr-code"
import { cn } from "@/lib/utils"

type ParkingEntryQrProps = {
  className?: string
  /** Демо-ID брони — в проде подставляется токен с бэкенда */
  bookingId?: string
  /** Сторона QR в px (больше = мельче модули, «богаче» узор) */
  size?: number
}

/**
 * Одноразовый QR для въезда: плотная разметка (уровень H), длинная полезная нагрузка, логотип XPARK в центре.
 */
export const ParkingEntryQr = ({
  className,
  bookingId = "bk_8f3a2c91e04d",
  size = 320,
}: ParkingEntryQrProps) => {
  const value = useMemo(() => {
    const core = `xpark:entry:v3|${bookingId}|lot=central|spot=P3|lvl=B1|tz=Europe/Moscow`
    const crypto = `exp=1712082060|nonce=${bookingId.slice(-12)}|alg=EdDSA`
    const pad =
      "|meta=parking.one_time|channel=app|ver=2.1|hmac=sha256:" +
      "a7f3e9d2c1b80456a7f3e9d2c1b80456a7f3e9d2c1b80456a7f3e9d2c1b80456"
    return `${core}|${crypto}${pad}`
  }, [bookingId])

  const logoBox = Math.round(size * 0.22)
  const logoInner = Math.round(size * 0.18)

  return (
    <div
      className={cn(
        "inline-flex rounded-2xl border-2 border-foreground/[0.08] bg-white p-3 shadow-xl ring-1 ring-black/[0.04]",
        className,
      )}
    >
      <div
        className="relative"
        style={{ width: size, height: size }}
      >
        <QRCode
          value={value}
          size={size}
          level="H"
          fgColor="#0a0a0b"
          bgColor="#ffffff"
          title="QR для разового въезда XPARK"
          className="h-full w-full max-w-none"
          style={{ shapeRendering: "crispEdges" }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-1 shadow-md ring-[3px] ring-white"
          style={{ width: logoBox + 8, height: logoBox + 8 }}
          aria-hidden
        >
          <div
            className="flex h-full w-full items-center justify-center rounded-xl bg-black"
            style={{ width: logoBox, height: logoBox }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- локальный SVG */}
            <img
              src="/logo-xpark.svg"
              alt=""
              width={logoInner}
              height={logoInner}
              className="object-contain"
              style={{ width: logoInner, height: logoInner }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
