"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { useMarketingNewsOverlay } from "@/components/blocks/marketing-shell"

export type ExpandableCardProps = {
  title: string
  src: string
  description: string
  children?: React.ReactNode
  className?: string
  classNameExpanded?: string
}

export const ExpandableCard = ({
  title,
  src,
  description,
  children,
  className,
  classNameExpanded,
}: ExpandableCardProps) => {
  const [active, setActive] = React.useState(false)
  const cardRef = React.useRef<HTMLDivElement>(null)
  const newsOverlay = useMarketingNewsOverlay()
  const id = React.useId()
  const layoutPrefix = React.useMemo(
    () => id.replace(/:/g, ""),
    [id],
  )

  React.useEffect(() => {
    if (!newsOverlay || !active) return
    newsOverlay.registerNewsOverlay()
    return () => {
      newsOverlay.unregisterNewsOverlay()
    }
  }, [active, newsOverlay])

  React.useEffect(() => {
    if (!active) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(false)
    }

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setActive(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("touchstart", handleClickOutside)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("touchstart", handleClickOutside)
    }
  }, [active])

  const handleOpen = React.useCallback(() => setActive(true), [])
  const handleClose = React.useCallback(() => setActive(false), [])

  const handleCollapsedKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleOpen()
    }
  }

  return (
    <>
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-10 h-full w-full bg-background/60 backdrop-blur-md dark:bg-black/50"
            aria-hidden
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {active && (
          <div
            className="fixed inset-0 z-[100] flex min-h-0 items-center justify-center overflow-y-auto overflow-x-hidden px-3 py-6 sm:mt-16 sm:px-4 sm:py-10"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`card-title-${layoutPrefix}`}
          >
            <motion.div
              layoutId={`card-${layoutPrefix}`}
              ref={cardRef}
              className={cn(
                "relative flex min-h-0 w-full max-w-[850px] flex-col overflow-hidden rounded-2xl sm:rounded-t-3xl bg-zinc-50 shadow-sm dark:bg-zinc-950 dark:shadow-none",
                "max-h-[min(calc(100dvh-3rem),900px)] sm:max-h-[min(calc(100dvh-5rem),900px)]",
                classNameExpanded,
              )}
            >
              <motion.div layoutId={`image-${layoutPrefix}`} className="shrink-0">
                <div className="relative before:pointer-events-none before:absolute before:inset-x-0 before:bottom-[-1px] before:z-10 before:h-16 before:bg-gradient-to-t before:from-zinc-50 dark:before:from-zinc-950">
                  {/* eslint-disable-next-line @next/next/no-img-element -- внешние URL Unsplash */}
                  <img
                    src={src}
                    alt=""
                    className="h-80 w-full object-cover object-center"
                  />
                </div>
              </motion.div>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]">
                <div className="flex shrink-0 items-start justify-between gap-4 p-8 pb-6">
                  <div className="min-w-0 pr-2">
                    <motion.p
                      layoutId={`description-${layoutPrefix}`}
                      className="text-lg text-zinc-500 dark:text-zinc-400"
                    >
                      {description}
                    </motion.p>
                    <motion.h3
                      layoutId={`title-${layoutPrefix}`}
                      id={`card-title-${layoutPrefix}`}
                      className="mt-0.5 text-4xl font-semibold text-black dark:text-white sm:text-4xl"
                    >
                      {title}
                    </motion.h3>
                  </div>
                  <motion.button
                    type="button"
                    aria-label="Закрыть"
                    layoutId={`button-${layoutPrefix}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200/90 bg-zinc-50 text-black/70 transition-colors duration-300 hover:border-gray-300/90 hover:bg-neutral-50 hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-zinc-900 dark:bg-zinc-950 dark:text-white/70 dark:hover:border-zinc-800 dark:hover:bg-neutral-950 dark:hover:text-white"
                    onClick={handleClose}
                  >
                    <motion.span
                      animate={{ rotate: active ? 45 : 0 }}
                      transition={{ duration: 0.4 }}
                      className="inline-flex"
                    >
                      <Plus className="size-5" strokeWidth={2} aria-hidden />
                    </motion.span>
                  </motion.button>
                </div>

                <motion.div
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-start gap-4 px-6 pb-10 text-base text-zinc-500 dark:text-zinc-400 sm:px-8"
                >
                  {children}
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.div
        layoutId={`card-${layoutPrefix}`}
        role="button"
        tabIndex={0}
        aria-expanded={active}
        aria-haspopup="dialog"
        aria-label={`${title}. ${description}. Открыть подробности`}
        onClick={handleOpen}
        onKeyDown={handleCollapsedKeyDown}
        className={cn(
          "flex w-full cursor-pointer flex-col items-stretch justify-between rounded-2xl border border-gray-200/70 bg-zinc-50 p-3 shadow-sm dark:border-zinc-900 dark:bg-zinc-950 dark:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className,
        )}
      >
        <div className="flex w-full flex-col gap-4">
          <motion.div layoutId={`image-${layoutPrefix}`} className="w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- внешние URL Unsplash */}
            <img
              src={src}
              alt=""
              className="aspect-[4/3] h-auto w-full rounded-lg object-cover object-center"
            />
          </motion.div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col text-left">
              <motion.p
                layoutId={`description-${layoutPrefix}`}
                className="text-sm font-medium text-zinc-500 dark:text-zinc-400"
              >
                {description}
              </motion.p>
              <motion.h3
                layoutId={`title-${layoutPrefix}`}
                className="font-semibold text-black dark:text-white"
              >
                {title}
              </motion.h3>
            </div>
            <motion.span
              layoutId={`button-${layoutPrefix}`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gray-200/90 bg-zinc-50 text-black/70 dark:border-zinc-900 dark:bg-zinc-950 dark:text-white/70"
              aria-hidden
            >
              <motion.span
                animate={{ rotate: active ? 45 : 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex"
              >
                <Plus className="size-4" strokeWidth={2} />
              </motion.span>
            </motion.span>
          </div>
        </div>
      </motion.div>
    </>
  )
}
