import type { ComponentProps } from "react"
import { InfiniteSlider } from "@/components/ui/infinite-slider"
import { cn } from "@/lib/utils"

export type LogoCloudLogo = {
  src: string
  alt: string
  width?: number
  height?: number
}

type LogoCloudProps = ComponentProps<"div"> & {
  logos: LogoCloudLogo[]
  /** Длительность цикла анимации (сек), больше — медленнее */
  duration?: number
  /** Длительность при наведении */
  durationOnHover?: number
  gap?: number
  reverse?: boolean
  /** Без инверсии в dark — для белой полосы на тёмной теме сайта */
  onLightBackground?: boolean
}

export const LogoCloud = ({
  className,
  logos,
  duration = 45,
  durationOnHover = 22,
  gap = 56,
  reverse = true,
  onLightBackground = false,
  ...props
}: LogoCloudProps) => {
  return (
    <div
      {...props}
      className={cn(
        "overflow-hidden py-5 [mask-image:linear-gradient(to_right,transparent,black,transparent)]",
        className,
      )}
    >
      <InfiniteSlider
        gap={gap}
        reverse={reverse}
        duration={duration}
        durationOnHover={durationOnHover}
      >
        {logos.map((logo, index) => (
          // Внешние SVG wordmarks в бесконечной ленте; next/image не даёт выигрыша для вектора
          // eslint-disable-next-line @next/next/no-img-element -- внешние SVG с svgl.app
          <img
            key={`${logo.src}-${index}`}
            alt={logo.alt}
            className={cn(
              "pointer-events-none h-9 w-auto select-none opacity-90 sm:h-10 md:h-12",
              !onLightBackground && "dark:brightness-0 dark:invert",
            )}
            height={logo.height}
            loading="lazy"
            src={logo.src}
            width={logo.width}
          />
        ))}
      </InfiniteSlider>
    </div>
  )
}
