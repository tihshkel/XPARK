"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  LayoutDashboard,
  MapPin,
  CreditCard,
  Star,
  History,
  Settings,
  Search,
  ChevronDown,
  LogOut,
  Car,
  QrCode,
  Wallet,
  Bell,
  Shield,
  Home,
  HelpCircle,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const softSpring = "cubic-bezier(0.25, 1.1, 0.4, 1)"

type RailId = "dashboard" | "find" | "payments" | "points" | "history" | "settings"

type MenuChild = { label: string; href: string }
type MenuItem = {
  id: string
  label: string
  href: string
  icon: LucideIcon
  children?: MenuChild[]
}
type MenuSection = { title: string; items: MenuItem[] }

const railItems: { id: RailId; icon: LucideIcon; label: string; href: string }[] = [
  { id: "dashboard", icon: LayoutDashboard, label: "Панель", href: "/app/dashboard" },
  { id: "find", icon: MapPin, label: "Парковки", href: "/app/find" },
  { id: "payments", icon: CreditCard, label: "Платежи", href: "/app/dashboard?tab=payments" },
  { id: "points", icon: Star, label: "Баллы", href: "/app/dashboard?tab=points" },
  { id: "history", icon: History, label: "История", href: "/app/dashboard?tab=history" },
]

const sidebarContent: Record<RailId, { title: string; sections: MenuSection[] }> = {
  dashboard: {
    title: "Панель",
    sections: [
      {
        title: "Бронирование",
        items: [
          { id: "d1", label: "Обзор", href: "/app/dashboard", icon: LayoutDashboard },
          {
            id: "d2",
            label: "Выбор места",
            href: "/app/dashboard?tab=booking",
            icon: Car,
            children: [
              { label: "Схема парковки", href: "/app/dashboard?tab=booking" },
              { label: "Свободные места", href: "/app/dashboard?tab=booking" },
            ],
          },
          {
            id: "d3",
            label: "Моя бронь",
            href: "/app/dashboard?tab=active",
            icon: QrCode,
            children: [
              { label: "QR для въезда", href: "/app/dashboard?tab=active" },
              { label: "Статус брони", href: "/app/dashboard?tab=active" },
            ],
          },
        ],
      },
      {
        title: "Быстрый доступ",
        items: [
          { id: "d4", label: "Платежи", href: "/app/dashboard?tab=payments", icon: Wallet },
          { id: "d5", label: "Баллы", href: "/app/dashboard?tab=points&section=balance", icon: Star },
          { id: "d6", label: "История", href: "/app/dashboard?tab=history", icon: History },
        ],
      },
    ],
  },
  find: {
    title: "Парковки",
    sections: [
      {
        title: "Поиск",
        items: [
          { id: "f1", label: "Карта и список", href: "/app/find", icon: MapPin },
          {
            id: "f2",
            label: "Фильтры",
            href: "/app/find",
            icon: Search,
            children: [
              { label: "Крытая / открытая", href: "/app/find" },
              { label: "EV-зарядка", href: "/app/find" },
            ],
          },
        ],
      },
    ],
  },
  payments: {
    title: "Платежи",
    sections: [
      {
        title: "Способы оплаты",
        items: [
          { id: "p1", label: "Мои карты", href: "/app/dashboard?tab=payments", icon: CreditCard },
          {
            id: "p2",
            label: "Управление",
            href: "/app/dashboard?tab=payments",
            icon: Wallet,
            children: [
              { label: "Основная карта", href: "/app/dashboard?tab=payments" },
              { label: "Добавить карту", href: "/app/dashboard?tab=payments" },
            ],
          },
        ],
      },
    ],
  },
  points: {
    title: "Баллы",
    sections: [
      {
        title: "Лояльность",
        items: [
          {
            id: "pt1",
            label: "Баланс и правила",
            href: "/app/dashboard?tab=points&section=balance",
            icon: Star,
          },
          {
            id: "pt2",
            label: "Операции",
            href: "/app/dashboard?tab=points&section=accruals",
            icon: History,
            children: [
              { label: "Начисления", href: "/app/dashboard?tab=points&section=accruals" },
              { label: "Списания", href: "/app/dashboard?tab=points&section=debits" },
            ],
          },
        ],
      },
    ],
  },
  history: {
    title: "История",
    sections: [
      {
        title: "Бронирования",
        items: [
          { id: "h1", label: "Все записи", href: "/app/dashboard?tab=history", icon: History },
        ],
      },
    ],
  },
  settings: {
    title: "Настройки",
    sections: [
      {
        title: "Аккаунт",
        items: [
          {
            id: "s1",
            label: "Профиль",
            href: "/app/dashboard?panel=settings&settingsTab=profile",
            icon: Settings,
          },
          {
            id: "s2",
            label: "Уведомления",
            href: "/app/dashboard?panel=settings&settingsTab=notifications",
            icon: Bell,
          },
          {
            id: "s3",
            label: "Безопасность",
            href: "/app/dashboard?panel=settings&settingsTab=security",
            icon: Shield,
          },
        ],
      },
      {
        title: "Сервис",
        items: [
          { id: "s4", label: "На главную", href: "/", icon: Home },
          {
            id: "s5",
            label: "Помощь",
            href: "/#faq",
            icon: HelpCircle,
          },
        ],
      },
    ],
  },
}

const parseHref = (href: string | undefined | null) => {
  if (!href || typeof href !== "string") {
    return {
      path: "",
      tab: null as string | null,
      panel: null as string | null,
      section: null as string | null,
      settingsTab: null as string | null,
      hasTab: false,
    }
  }
  if (href.startsWith("#")) {
    return {
      path: "",
      tab: null as string | null,
      panel: null as string | null,
      section: null as string | null,
      settingsTab: null as string | null,
      hasTab: false,
    }
  }
  const url = new URL(href, "http://localhost")
  return {
    path: url.pathname,
    tab: url.searchParams.get("tab"),
    panel: url.searchParams.get("panel"),
    section: url.searchParams.get("section"),
    settingsTab: url.searchParams.get("settingsTab"),
    hasTab: url.searchParams.has("tab"),
  }
}

const isHrefActive = (
  pathname: string | null | undefined,
  tab: string | null,
  panel: string | null,
  section: string | null,
  settingsTab: string | null,
  href: string | undefined | null,
) => {
  if (!href || typeof href !== "string") return false
  const pathCurrent = pathname ?? ""
  if (href.startsWith("#")) return false
  const { path, tab: hrefTab, panel: hrefPanel, section: hrefSection, settingsTab: hrefSettingsTab, hasTab } =
    parseHref(href)
  if (path !== pathCurrent) return false

  if (hrefPanel === "settings") {
    if (panel !== "settings") return false
    if (!hrefSettingsTab) return true
    const current = settingsTab ?? "profile"
    return current === hrefSettingsTab
  }
  if (panel === "settings" && hrefPanel !== "settings") return false

  const effectiveTab = tab ?? "booking"
  if (hasTab && hrefTab) {
    if (effectiveTab !== hrefTab) return false
    if (hrefSection) {
      const currentSection = section ?? (hrefTab === "points" ? "balance" : null)
      return hrefSection === currentSection
    }
    if (hrefTab === "points" && path === "/app/dashboard") {
      const currentSection = section ?? "balance"
      return currentSection === "balance"
    }
    return true
  }
  if (path === "/app/dashboard" && !hasTab && !hrefPanel) {
    return (tab === null || tab === "") && panel !== "settings"
  }
  if (path === "/app/find") return true
  return false
}

const inferRailFromUrl = (
  pathname: string | null | undefined,
  tab: string | null,
  panel: string | null,
): RailId => {
  const path = pathname ?? ""
  if (panel === "settings") return "settings"
  if (path.startsWith("/app/find")) return "find"
  if (!path.startsWith("/app/dashboard")) return "dashboard"
  if (tab === "payments") return "payments"
  if (tab === "points") return "points"
  if (tab === "history") return "history"
  return "dashboard"
}

const XparkLogoMark = () => (
  <svg width="22" height="22" viewBox="0 0 426 436" fill="none" className="text-neutral-50">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0 100.38C0 176.745 0.293013 201.74 1.22601 204.853C2.91601 210.492 8.568 215.895 14.284 217.334C17.614 218.173 45.631 218.493 115.691 218.493H212.496L106.998 324.006L1.5 429.519L104.5 429.256L207.5 428.993L214.5 425.679C221.019 422.592 224.781 419.09 269.279 374.683L317.059 327.001L371.279 381.321L425.5 435.641L425.781 335.817C425.995 259.992 425.771 234.928 424.851 231.563C423.345 226.056 417.511 220.006 412.315 218.564C409.75 217.851 376.706 217.502 311.502 217.499L214.504 217.493L319.252 112.741C376.863 55.128 424 7.64299 424 7.21899C424 6.79499 377.538 6.57 320.75 6.72L217.5 6.993L211.5 9.76399C206.191 12.216 199.998 18.058 157.701 60.514C131.412 86.902 109.588 108.493 109.205 108.493C108.821 108.493 84.093 84.082 54.253 54.246L0 0V100.38Z"
      fill="currentColor"
    />
  </svg>
)

type XparkTwoLevelSidebarProps = {
  onNavigate?: () => void
  className?: string
  /** Синхронизация ширины отступа под фиксированную панель (lg). */
  onCollapsedChange?: (collapsed: boolean) => void
}

export const XparkTwoLevelSidebar = ({
  onNavigate,
  className,
  onCollapsedChange,
}: XparkTwoLevelSidebarProps) => {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tab = searchParams.get("tab")
  const panel = searchParams.get("panel")
  const urlSection = searchParams.get("section")
  const settingsTab = searchParams.get("settingsTab")

  const activeRail = inferRailFromUrl(pathname, tab, panel)
  const content = sidebarContent[activeRail]

  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [collapsed, setCollapsed] = useState(false)
  const [search, setSearch] = useState("")

  useEffect(() => {
    onCollapsedChange?.(collapsed)
  }, [collapsed, onCollapsedChange])

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return content.sections
    return content.sections
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.children?.some((c) => c.label.toLowerCase().includes(q)),
        ),
      }))
      .filter((s) => s.items.length > 0)
  }, [content.sections, search])

  const handleLinkClick = () => {
    onNavigate?.()
  }

  const [viewer, setViewer] = useState<{ name: string; email: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const r = await fetch("/api/backend/auth/me")
      if (!r.ok || cancelled) return
      const d = (await r.json()) as { name: string; email: string }
      if (!cancelled) setViewer({ name: d.name, email: d.email })
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const handleLogout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    window.location.href = "/auth/login"
  }, [])

  const initials =
    viewer?.name
      ?.split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U"

  return (
    <div
      className={cn(
        "flex h-full min-h-0 bg-neutral-950 text-neutral-50 lg:border lg:border-neutral-800 lg:shadow-sm",
        className,
      )}
    >
      <nav
        aria-label="Основная навигация"
        className="flex w-16 shrink-0 flex-col items-center gap-2 border-r border-neutral-800 py-4"
      >
        <Link
          href="/"
          onClick={handleLinkClick}
          className="mb-1 flex size-10 items-center justify-center rounded-lg hover:bg-neutral-800"
          aria-label="XPARK — главная"
        >
          <XparkLogoMark />
        </Link>

        <div className="flex w-full flex-col items-center gap-1.5">
          {railItems.map((item) => {
            const active = activeRail === item.id
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={handleLinkClick}
                title={item.label}
                className={cn(
                  "flex size-10 items-center justify-center rounded-lg transition-colors duration-300",
                  active
                    ? "bg-neutral-800 text-neutral-50"
                    : "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200",
                )}
                style={{ transitionTimingFunction: softSpring }}
              >
                <item.icon className="size-[18px]" strokeWidth={1.75} />
              </Link>
            )
          })}
        </div>

        <div className="flex-1" />

        <Link
          href="/app/dashboard?panel=settings"
          onClick={handleLinkClick}
          className={cn(
            "flex size-10 items-center justify-center rounded-lg transition-colors duration-300",
            activeRail === "settings"
              ? "bg-neutral-800 text-neutral-50"
              : "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200",
          )}
          title="Настройки"
          style={{ transitionTimingFunction: softSpring }}
        >
          <Settings className="size-[18px]" strokeWidth={1.75} />
        </Link>

        <div className="relative mt-1 size-9 rounded-full border border-neutral-700 bg-neutral-900">
          <span className="flex size-full items-center justify-center text-xs font-semibold text-neutral-300">
            U
          </span>
        </div>
      </nav>

      <aside
        className={cn(
          "flex min-h-0 min-w-0 flex-col gap-3 py-4 transition-[width,padding] duration-500",
          collapsed ? "w-16 px-0" : "w-72 px-4 sm:w-80",
        )}
        style={{ transitionTimingFunction: softSpring }}
      >
        <div className="flex shrink-0 items-center justify-between gap-1">
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="mx-auto flex size-10 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
              aria-label="Развернуть панель"
            >
              <ChevronDown className="size-4 rotate-180" />
            </button>
          ) : (
            <>
              <span className="sr-only">Свернуть боковую панель</span>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="ml-auto flex size-10 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                aria-label="Свернуть панель"
              >
                <ChevronDown className="size-4 -rotate-90" />
              </button>
            </>
          )}
        </div>

        {!collapsed && (
          <div className="flex shrink-0 items-center gap-2 px-1">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-neutral-500">XPARK</p>
              <p className="truncate font-semibold text-neutral-50">{content.title}</p>
            </div>
          </div>
        )}

        <div
          className={cn(
            "relative shrink-0 transition-all duration-500",
            collapsed ? "flex justify-center px-0" : "w-full",
          )}
          style={{ transitionTimingFunction: softSpring }}
        >
          <div
            className={cn(
              "relative flex h-10 items-center rounded-lg border border-neutral-800 bg-black transition-all duration-500",
              collapsed ? "w-10 justify-center" : "w-full",
            )}
            style={{ transitionTimingFunction: softSpring }}
          >
            <div className="flex size-10 shrink-0 items-center justify-center">
              <Search className="size-4 text-neutral-400" />
            </div>
            <div
              className={cn(
                "min-w-0 flex-1 overflow-hidden transition-opacity duration-500",
                collapsed ? "pointer-events-none w-0 opacity-0" : "opacity-100 pr-2",
              )}
            >
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск в меню..."
                tabIndex={collapsed ? -1 : 0}
                className="h-10 w-full bg-transparent text-sm text-neutral-50 placeholder:text-neutral-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain",
            collapsed ? "flex flex-col items-center gap-2" : "space-y-4",
          )}
        >
          {filteredSections.map((menuSection) => (
            <div key={menuSection.title} className="w-full">
              <div
                className={cn(
                  "overflow-hidden transition-all duration-500",
                  collapsed ? "h-0 opacity-0" : "mb-2 h-auto px-1 opacity-100",
                )}
              >
                <p className="text-xs font-medium text-neutral-500">{menuSection.title}</p>
              </div>
              <ul className="space-y-0.5">
                {menuSection.items.map((item) => {
                  const Icon = item.icon
                  const open = expanded.has(item.id)
                  const itemActive = isHrefActive(pathname, tab, panel, urlSection, settingsTab, item.href)
                  const childActive =
                    item.children?.some((child) =>
                      isHrefActive(pathname, tab, panel, urlSection, settingsTab, child.href),
                    ) ?? false
                  const parentOnlyActive = itemActive && !item.children
                  const groupActive = Boolean(item.children && childActive)
                  return (
                    <li key={item.id} className="w-full">
                      <div
                        className={cn(
                          "flex w-full items-center rounded-lg transition-colors",
                          parentOnlyActive && "bg-neutral-800",
                          groupActive && "bg-neutral-800/50",
                          !parentOnlyActive && !groupActive && "hover:bg-neutral-800/80",
                        )}
                      >
                        <Link
                          href={item.href}
                          onClick={handleLinkClick}
                          className={cn(
                            "flex min-w-0 flex-1 items-center gap-3 rounded-lg py-2 text-sm text-neutral-200",
                            collapsed ? "justify-center px-0" : "px-3",
                          )}
                        >
                          <Icon className="size-4 shrink-0 text-neutral-300" strokeWidth={1.75} />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </Link>
                        {item.children && !collapsed && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(item.id)}
                            className="flex size-9 shrink-0 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                            aria-expanded={open}
                            aria-label={open ? "Свернуть" : "Развернуть"}
                          >
                            <ChevronDown
                              className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
                              style={{ transitionTimingFunction: softSpring }}
                            />
                          </button>
                        )}
                      </div>
                      {item.children && open && !collapsed && (
                        <ul className="ml-4 mt-1 space-y-0.5 border-l border-neutral-800 pl-3">
                          {item.children.map((child) => {
                            const childIsActive = isHrefActive(
                              pathname,
                              tab,
                              panel,
                              urlSection,
                              settingsTab,
                              child.href,
                            )
                            return (
                              <li key={child.label}>
                                <Link
                                  href={child.href}
                                  onClick={handleLinkClick}
                                  className={cn(
                                    "block rounded-md px-2 py-2 text-sm hover:bg-neutral-800/60 hover:text-neutral-200",
                                    childIsActive
                                      ? "bg-neutral-800 text-neutral-50"
                                      : "text-neutral-400",
                                  )}
                                >
                                  {child.label}
                                </Link>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>

        {!collapsed && (
          <div className="shrink-0 border-t border-neutral-800 pt-3">
            <div className="flex items-center gap-2 px-2 py-2">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900 text-xs font-semibold">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{viewer?.name ?? "Пользователь"}</p>
                <p className="truncate text-xs text-neutral-500">{viewer?.email ?? "…"}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-1 w-full justify-start gap-2 rounded-lg text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
              onClick={() => void handleLogout()}
            >
              <LogOut className="size-4" />
              Выйти
            </Button>
          </div>
        )}
      </aside>
    </div>
  )
}

export default XparkTwoLevelSidebar
