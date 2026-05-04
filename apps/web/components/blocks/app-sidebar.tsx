"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"
import { XparkTwoLevelSidebar } from "@/components/ui/sidebar-component"
import { cn } from "@/lib/utils"

const SidebarFallback = () => (
  <div className="flex h-full w-[22rem] shrink-0 animate-pulse bg-neutral-950" />
)

export const AppSidebar = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="flex shrink-0">
      <div
        aria-hidden
        className={cn(
          "hidden shrink-0 transition-[width] duration-500 ease-out lg:block",
          sidebarCollapsed ? "w-32" : "w-96",
        )}
        style={{ transitionTimingFunction: "cubic-bezier(0.25, 1.1, 0.4, 1)" }}
      />
      <div className="relative min-w-0">
        <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center gap-3 border-b bg-background/80 backdrop-blur-xl px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Открыть меню"
          className="p-1"
        >
          <Menu className="size-5" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <svg
            width="20"
            height="20"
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
          <span className="font-bold text-sm">XPARK</span>
        </Link>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[min(100vw,24rem)] max-w-full max-h-[100dvh] transition-transform duration-300",
          "lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:h-[100dvh] lg:max-h-[100dvh] lg:w-auto lg:max-w-none lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-full max-h-[100dvh] flex-col lg:h-full lg:max-h-[100dvh] lg:py-0">
          <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950 px-3 py-2.5 lg:hidden">
            <Link href="/" className="flex items-center gap-2 text-neutral-50" onClick={() => setMobileOpen(false)}>
              <svg width="20" height="20" viewBox="0 0 426 436" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M0 100.38C0 176.745 0.293013 201.74 1.22601 204.853C2.91601 210.492 8.568 215.895 14.284 217.334C17.614 218.173 45.631 218.493 115.691 218.493H212.496L106.998 324.006L1.5 429.519L104.5 429.256L207.5 428.993L214.5 425.679C221.019 422.592 224.781 419.09 269.279 374.683L317.059 327.001L371.279 381.321L425.5 435.641L425.781 335.817C425.995 259.992 425.771 234.928 424.851 231.563C423.345 226.056 417.511 220.006 412.315 218.564C409.75 217.851 376.706 217.502 311.502 217.499L214.504 217.493L319.252 112.741C376.863 55.128 424 7.64299 424 7.21899C424 6.79499 377.538 6.57 320.75 6.72L217.5 6.993L211.5 9.76399C206.191 12.216 199.998 18.058 157.701 60.514C131.412 86.902 109.588 108.493 109.205 108.493C108.821 108.493 84.093 84.082 54.253 54.246L0 0V100.38Z"
                  fill="currentColor"
                />
              </svg>
              <span className="font-bold text-sm">XPARK</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Закрыть меню"
              className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 overflow-hidden lg:h-full">
            <Suspense fallback={<SidebarFallback />}>
              <XparkTwoLevelSidebar
                onNavigate={() => setMobileOpen(false)}
                onCollapsedChange={setSidebarCollapsed}
                className="h-full min-h-0 w-full min-w-0 flex-1"
              />
            </Suspense>
          </div>
        </div>
      </aside>
    </div>
    </div>
  )
}
