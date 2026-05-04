"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useMarketingNewsOverlay } from "@/components/blocks/marketing-shell"

const menuItems = [
  { name: "Возможности", href: "#features" },
  { name: "Как работает", href: "#how-it-works" },
  { name: "FAQ", href: "#faq" },
]

export const Header = () => {
  const pathname = usePathname()
  const [menuState, setMenuState] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const newsOverlay = useMarketingNewsOverlay()
  const overlayActive = newsOverlay?.overlayActive ?? false

  const isHomeHero = pathname === "/" && !isScrolled
  /** Светлая типографика поверх тёмного hero; кнопки в открытом мобильном меню — на светлой панели */
  const useLightNavChrome = isHomeHero && !menuState

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (overlayActive) {
      setMenuState(false)
    }
  }, [overlayActive])

  return (
    <header
      aria-hidden={overlayActive}
      className={cn(
        "transition-[opacity,transform,visibility] duration-300 ease-out",
        overlayActive &&
          "pointer-events-none invisible -translate-y-full opacity-0",
      )}
    >
      <nav
        data-state={menuState ? "active" : undefined}
        className="group fixed z-20 w-full px-4"
      >
        <div
          className={cn(
            "mx-auto mt-2 max-w-6xl px-6 transition-all duration-500 lg:px-12",
            isScrolled &&
              "bg-background/80 max-w-4xl rounded-2xl border backdrop-blur-xl shadow-sm shadow-black/5 lg:px-5",
          )}
        >
          <div className="relative flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
            <div className="flex w-full justify-between lg:w-auto">
              <Link
                href="/"
                aria-label="XPARK — главная"
                className={cn(
                  "flex items-center gap-2.5",
                  useLightNavChrome && "text-white",
                )}
              >
                <XparkLogo />
                <span className="text-lg font-bold tracking-tight">XPARK</span>
              </Link>

              <button
                type="button"
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState ? "Закрыть меню" : "Открыть меню"}
                className={cn(
                  "relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden",
                  useLightNavChrome && "text-white",
                )}
              >
                <Menu
                  className={cn(
                    "size-5 duration-200",
                    menuState && "rotate-180 scale-0 opacity-0",
                  )}
                />
                <X
                  className={cn(
                    "absolute inset-0 m-auto size-5 -rotate-180 scale-0 opacity-0 duration-200",
                    menuState && "rotate-0 scale-100 opacity-100",
                  )}
                />
              </button>
            </div>

            <div className="absolute inset-0 m-auto hidden size-fit lg:block">
              <ul className="flex gap-8 text-sm">
                {menuItems.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block duration-200",
                        useLightNavChrome
                          ? "text-white/80 hover:text-white"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={cn(
                "bg-background mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-2xl border p-6 shadow-2xl shadow-black/5 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-3 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none",
                menuState && "block",
              )}
            >
              <div className="lg:hidden">
                <ul className="space-y-6 text-base">
                  {menuItems.map((item) => (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        onClick={() => setMenuState(false)}
                        className="text-muted-foreground hover:text-foreground block duration-200"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-2 sm:space-y-0 md:w-fit">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className={cn(
                    isScrolled && "lg:hidden",
                    useLightNavChrome &&
                      "text-white hover:bg-white/15 hover:text-white",
                  )}
                >
                  <Link href="/auth/login">Войти</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className={cn(
                    isScrolled && "lg:hidden",
                    useLightNavChrome &&
                      "bg-white text-black shadow-sm hover:bg-white/90",
                  )}
                >
                  <Link href="/auth/register">Регистрация</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className={cn(isScrolled ? "lg:inline-flex" : "hidden")}
                >
                  <Link href="/app/dashboard">Начать</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}

const XparkLogo = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 426 436"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0 100.38C0 176.745 0.293013 201.74 1.22601 204.853C2.91601 210.492 8.568 215.895 14.284 217.334C17.614 218.173 45.631 218.493 115.691 218.493H212.496L106.998 324.006L1.5 429.519L104.5 429.256L207.5 428.993L214.5 425.679C221.019 422.592 224.781 419.09 269.279 374.683L317.059 327.001L371.279 381.321L425.5 435.641L425.781 335.817C425.995 259.992 425.771 234.928 424.851 231.563C423.345 226.056 417.511 220.006 412.315 218.564C409.75 217.851 376.706 217.502 311.502 217.499L214.504 217.493L319.252 112.741C376.863 55.128 424 7.64299 424 7.21899C424 6.79499 377.538 6.57 320.75 6.72L217.5 6.993L211.5 9.76399C206.191 12.216 199.998 18.058 157.701 60.514C131.412 86.902 109.588 108.493 109.205 108.493C108.821 108.493 84.093 84.082 54.253 54.246L0 0V100.38Z"
      fill="currentColor"
    />
  </svg>
)
