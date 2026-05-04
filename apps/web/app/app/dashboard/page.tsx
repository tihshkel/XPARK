"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { ActiveBookingDto, MeResponseDto, ParkingLotDto, ParkingSpotDto } from "@xpark/shared"
import {
  QrCode,
  Star,
  CreditCard,
  History,
  MapPin,
  Clock,
  XCircle,
  Timer,
  Car,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  TrendingUp,
  ChevronRight,
  Shield,
  ArrowDown,
  Accessibility,
  User,
  Mail,
  Smartphone,
  Bell,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { hourlyByn, withByn } from "@/lib/currency"
import { ParkingEntryQr } from "@/components/ui/parking-entry-qr"
import { PaymentMethodSelector } from "@/components/ui/payment-1"
import Image from "next/image"
import Link from "next/link"

const parkingCarFilenames = [
  "Property 1=Default.png",
  "Property 1=Variant2.png",
  "Property 1=Variant3.png",
  "Property 1=Variant4.png",
  "Property 1=Variant5.png",
  "Property 1=Variant6.png",
] as const

const parkingCarPublicSrcs = parkingCarFilenames.map(
  (name) => `/${encodeURIComponent(name)}`,
)

const parkingCarVariantIndex = (spotId: string) => {
  let sum = 0
  for (let i = 0; i < spotId.length; i++) {
    sum += spotId.charCodeAt(i) * (i + 17)
  }
  return Math.abs(sum) % parkingCarPublicSrcs.length
}

const OccupiedCarSprite = ({
  spotId,
  facing,
  className,
}: {
  spotId: string
  facing: "up" | "down"
  className?: string
}) => {
  const src = parkingCarPublicSrcs[parkingCarVariantIndex(spotId)]
  return (
    // eslint-disable-next-line @next/next/no-img-element -- локальные PNG в public, в имени пробелы и =
    <img
      src={src}
      alt=""
      draggable={false}
      className={cn(
        "object-contain drop-shadow-sm",
        facing === "up" && "rotate-180",
        className,
      )}
    />
  )
}

const DASH_TABS = ["booking", "active", "points", "payments", "history"] as const
type DashTab = (typeof DASH_TABS)[number]

const SETTINGS_TABS = ["profile", "notifications", "security"] as const
type SettingsTabId = (typeof SETTINGS_TABS)[number]

const parseDashTab = (value: string | null): DashTab => {
  if (value && (DASH_TABS as readonly string[]).includes(value)) {
    return value as DashTab
  }
  return "booking"
}

const parseSettingsTab = (value: string | null): SettingsTabId => {
  if (value && (SETTINGS_TABS as readonly string[]).includes(value)) {
    return value as SettingsTabId
  }
  return "profile"
}

const tabHeaders: Record<DashTab, { kicker: string; title: string }> = {
  booking: { kicker: "Добро пожаловать", title: "Панель управления" },
  active: { kicker: "Бронь", title: "Моя бронь" },
  points: { kicker: "Лояльность", title: "Баллы" },
  payments: { kicker: "Оплата", title: "Платежи" },
  history: { kicker: "Архив", title: "История бронирований" },
}

const DashboardSkeleton = () => (
  <div className="space-y-8 animate-pulse">
    <div className="h-8 w-64 rounded-md bg-muted" />
    <div className="grid gap-4 sm:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-xl bg-muted" />
      ))}
    </div>
    <div className="h-10 w-full border-b border-muted" />
    <div className="h-96 rounded-xl bg-muted" />
  </div>
)

const DashboardPageClient = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const panel = searchParams.get("panel")
  const activeTab = parseDashTab(searchParams.get("tab"))
  const pointsSection = searchParams.get("section") ?? "balance"
  const settingsTab = parseSettingsTab(searchParams.get("settingsTab"))
  const lotParam = searchParams.get("lot")
  const parkingLotId = useMemo(() => {
    const n = lotParam ? Number(lotParam) : 1
    return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1
  }, [lotParam])

  const appendLot = (params: URLSearchParams) => {
    if (lotParam && /^\d+$/.test(lotParam)) {
      params.set("lot", lotParam)
    }
  }

  const navigateTab = (next: DashTab) => {
    const p = new URLSearchParams()
    p.set("tab", next)
    appendLot(p)
    if (next === "points") {
      const keep = searchParams.get("section")
      if (keep === "balance" || keep === "accruals" || keep === "debits") {
        p.set("section", keep)
      } else {
        p.set("section", "balance")
      }
    }
    router.push(`/app/dashboard?${p.toString()}`)
  }

  if (panel === "settings") {
    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">XPARK</p>
            <h1 className="text-2xl font-semibold tracking-tight">Настройки</h1>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const p = new URLSearchParams()
              appendLot(p)
              const q = p.toString()
              router.push(q ? `/app/dashboard?${q}` : "/app/dashboard")
            }}
          >
            К панели
          </Button>
        </div>
        <SettingsPanel activeTab={settingsTab} />
      </div>
    )
  }

  const header = tabHeaders[activeTab]

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{header.kicker}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{header.title}</h1>
        </div>
        <Button asChild size="sm">
          <Link href="/app/find">
            <MapPin className="size-4" />
            Найти парковку
          </Link>
        </Button>
      </div>

      <StatsCards />

      <Tabs value={activeTab} onValueChange={(v) => navigateTab(v as DashTab)} className="space-y-6">
        <TabsList className="h-auto w-full justify-start gap-0 overflow-x-auto rounded-none border-b bg-transparent p-0">
          {(
            [
              { value: "booking" as const, label: "Бронирование", icon: Car },
              { value: "active" as const, label: "Моя бронь", icon: QrCode },
              { value: "points" as const, label: "Баллы", icon: Star },
              { value: "payments" as const, label: "Платежи", icon: CreditCard },
              { value: "history" as const, label: "История", icon: History },
            ] as const
          ).map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="relative rounded-none border-b-2 border-transparent bg-transparent px-4 py-3 text-muted-foreground shadow-none transition-none data-[state=active]:border-foreground data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              <tab.icon className="mr-2 hidden size-3.5 sm:inline-block" />
              <span className="text-xs sm:text-sm">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="booking">
          <BookingTab parkingLotId={parkingLotId} />
        </TabsContent>
        <TabsContent value="active">
          <ActiveBookingTab parkingLotId={parkingLotId} />
        </TabsContent>
        <TabsContent value="points">
          <PointsTab section={pointsSection} />
        </TabsContent>
        <TabsContent value="payments">
          <PaymentsTab />
        </TabsContent>
        <TabsContent value="history">
          <HistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}

const DashboardPage = () => (
  <Suspense fallback={<DashboardSkeleton />}>
    <DashboardPageClient />
  </Suspense>
)

export default DashboardPage

const StatsCards = () => {
  const [me, setMe] = useState<MeResponseDto | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const r = await fetch("/api/backend/auth/me")
      if (!r.ok || cancelled) return
      const data = (await r.json()) as MeResponseDto
      if (!cancelled) setMe(data)
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const stats = [
    {
      label: "Баланс баллов",
      value: me ? me.pointsBalance.toLocaleString("be-BY") : "—",
      trend: me ? "из профиля API" : "загрузка…",
      icon: Wallet,
    },
    {
      label: "Бронирований",
      value: me ? String(me.bookingsCount) : "—",
      trend: me ? "из профиля API" : "загрузка…",
      icon: Car,
    },
    {
      label: "Сэкономлено",
      value: me ? withByn(me.savedByn) : "—",
      trend: me ? "баллами всего" : "загрузка…",
      icon: TrendingUp,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map((s) => (
        <div key={s.label} className="rounded-xl border bg-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <s.icon className="size-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold tracking-tight">{s.value}</p>
          <p className="text-xs text-muted-foreground">{s.trend}</p>
        </div>
      ))}
    </div>
  )
}

type SpotStatus = "free" | "occupied" | "reserved" | "disabled"

type ParkingSpot = {
  id: string
  row: "A" | "B" | "C" | "D"
  number: number
  status: SpotStatus
  isHandicap?: boolean
}

const mapApiSpot = (s: ParkingSpotDto): ParkingSpot => ({
  id: s.id,
  row: (["A", "B", "C", "D"].includes(s.row) ? s.row : "A") as ParkingSpot["row"],
  number: s.number,
  status: s.status,
  isHandicap: s.isHandicap,
})

const statusLabels: Record<SpotStatus | "selected", string> = {
  free: "Свободно",
  occupied: "Занято",
  reserved: "Забронировано",
  disabled: "Недоступно",
  selected: "Выбрано вами",
}

const BookingTab = ({ parkingLotId }: { parkingLotId: number }) => {
  const router = useRouter()
  const [spots, setSpots] = useState<ParkingSpot[]>([])
  const [lotMeta, setLotMeta] = useState<ParkingLotDto | null>(null)
  const [loadState, setLoadState] = useState<"loading" | "ok" | "error">("loading")
  const [selectedSpot, setSelectedSpot] = useState<string | null>(null)
  const [paymentType, setPaymentType] = useState<"money" | "points">("money")
  const [bookingSubmitting, setBookingSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoadState("loading")
    try {
      const [lotRes, spotsRes] = await Promise.all([
        fetch(`/api/backend/parking-lots/${parkingLotId}`),
        fetch(`/api/backend/parking-lots/${parkingLotId}/spots`),
      ])
      if (!lotRes.ok || !spotsRes.ok) throw new Error("bad")
      const lot = (await lotRes.json()) as ParkingLotDto
      const raw = (await spotsRes.json()) as ParkingSpotDto[]
      setLotMeta(lot)
      setSpots(raw.map(mapApiSpot))
      setLoadState("ok")
    } catch {
      setLoadState("error")
    }
  }, [parkingLotId])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const id = setInterval(() => void load(), 25000)
    return () => clearInterval(id)
  }, [load])

  const handleSpotClick = (spot: ParkingSpot) => {
    if (spot.status !== "free") return
    setSelectedSpot(selectedSpot === spot.id ? null : spot.id)
  }

  const handleBook = async () => {
    if (!selectedSpot) return
    setBookingSubmitting(true)
    try {
      const r = await fetch("/api/backend/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parkingLotId,
          spotId: selectedSpot,
          paymentType,
        }),
      })
      const errBody = (await r.json().catch(() => ({}))) as { error?: string }
      if (!r.ok) {
        window.alert(errBody.error ?? "Не удалось забронировать")
        return
      }
      setSelectedSpot(null)
      await load()
      router.push(`/app/dashboard?tab=active&lot=${parkingLotId}`)
    } finally {
      setBookingSubmitting(false)
    }
  }

  const freeCount = spots.filter((s) => s.status === "free").length
  const rowA = spots.filter((s) => s.row === "A")
  const rowB = spots.filter((s) => s.row === "B")
  const rowC = spots.filter((s) => s.row === "C")
  const rowD = spots.filter((s) => s.row === "D")

  const lotTitle = lotMeta?.name ?? "Парковка"
  const lotAddress = lotMeta?.address ?? ""
  const lotLevel = lotMeta?.level ?? "—"
  const pricePerHour = lotMeta?.price ?? 150

  if (loadState === "loading" && spots.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" aria-hidden />
        Загрузка схемы…
      </div>
    )
  }

  if (loadState === "error" && spots.length === 0) {
    return (
      <div className="rounded-xl border border-destructive/30 p-8 text-center space-y-3">
        <p className="text-destructive text-sm font-medium">Не удалось загрузить схему парковки</p>
        <Button size="sm" type="button" onClick={() => void load()}>
          Повторить
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-3 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Парковка «{lotTitle}»</h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <MapPin className="size-3" />
              {lotAddress}
              {lotLevel && lotLevel !== "—" ? ` · Уровень ${lotLevel}` : null}
            </p>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            {freeCount} свободно
          </Badge>
        </div>

        <div className="flex gap-4 flex-wrap text-[11px] text-muted-foreground">
          {([
            { label: "Свободно", cls: "bg-emerald-400" },
            { label: "Занято", cls: "bg-neutral-300" },
            { label: "Забронировано", cls: "bg-amber-400" },
            { label: "Выбрано", cls: "bg-foreground" },
          ]).map(({ label, cls }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-sm", cls)} />
              {label}
            </div>
          ))}
        </div>

        <div className="rounded-xl border bg-neutral-100 overflow-hidden">
          <div className="p-3 sm:p-5 overflow-x-auto">
            <div className="min-w-[480px] space-y-0">

              <div className="flex items-center justify-between px-2 pb-2">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                  <ArrowDown className="size-3" />
                  Въезд
                </div>
                <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                  Ряд A–B
                </span>
              </div>

              <ParkingRow spots={rowA} selectedSpot={selectedSpot} onSpotClick={handleSpotClick} facing="down" />

              <DrivingLane />

              <ParkingRow spots={rowB} selectedSpot={selectedSpot} onSpotClick={handleSpotClick} facing="up" />

              <div className="h-6 sm:h-8 relative flex items-center justify-center">
                <div className="absolute inset-x-0 top-1/2 h-px bg-neutral-200" />
                <span className="relative z-10 bg-neutral-100 px-3 text-[9px] font-semibold text-neutral-400 uppercase tracking-widest">
                  Ряд C–D
                </span>
              </div>

              <ParkingRow spots={rowC} selectedSpot={selectedSpot} onSpotClick={handleSpotClick} facing="down" />

              <DrivingLane />

              <ParkingRow spots={rowD} selectedSpot={selectedSpot} onSpotClick={handleSpotClick} facing="up" />

              <div className="flex items-center justify-end px-2 pt-2">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                  Выезд
                  <ArrowDown className="size-3 rotate-180" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="rounded-xl border bg-card sticky top-8">
          <div className="p-5 border-b">
            <h3 className="font-semibold text-sm">Оформление</h3>
          </div>
          <div className="p-5">
            {selectedSpot !== null ? (
              <SelectedSpotPanel
                spot={spots.find((s) => s.id === selectedSpot)!}
                parkingLotName={lotTitle}
                level={lotLevel}
                pricePerHour={pricePerHour}
                paymentType={paymentType}
                onPaymentTypeChange={setPaymentType}
                onBook={() => void handleBook()}
                bookingSubmitting={bookingSubmitting}
              />
            ) : (
              <div className="text-center py-12">
                <div className="size-14 mx-auto mb-4 rounded-xl bg-muted flex items-center justify-center">
                  <Car className="size-6 text-muted-foreground/30" />
                </div>
                <p className="text-sm text-muted-foreground">Выберите место на схеме</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Нажмите на зелёное место</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const ParkingRow = ({
  spots,
  selectedSpot,
  onSpotClick,
  facing,
}: {
  spots: ParkingSpot[]
  selectedSpot: string | null
  onSpotClick: (spot: ParkingSpot) => void
  facing: "up" | "down"
}) => (
  <div className="flex gap-1 sm:gap-1.5">
    {spots.map((spot) => {
      const isSelected = selectedSpot === spot.id
      const isFree = spot.status === "free"
      const isOccupied = spot.status === "occupied"
      const isReserved = spot.status === "reserved"
      const isDisabled = spot.status === "disabled"

      return (
        <button
          key={spot.id}
          onClick={() => onSpotClick(spot)}
          disabled={!isFree && !isSelected}
          aria-label={`Место ${spot.id} — ${statusLabels[isSelected ? "selected" : spot.status]}`}
          tabIndex={isFree ? 0 : -1}
          className={cn(
            "relative flex-1 aspect-[3/4] flex flex-col items-center justify-center transition-all duration-200",
            facing === "down"
              ? "rounded-t-md border-t-2 border-l-2 border-r-2"
              : "rounded-b-md border-b-2 border-l-2 border-r-2",
            isSelected
              ? "bg-foreground border-foreground text-background z-10 scale-[1.04] shadow-lg"
              : isFree
                ? "bg-emerald-50 border-emerald-300/60 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-400 cursor-pointer hover:scale-[1.02]"
                : isReserved
                  ? "bg-amber-50 border-amber-300/60 text-amber-600 cursor-not-allowed"
                  : isOccupied
                    ? "bg-neutral-200/60 border-neutral-300/50 text-neutral-400 cursor-not-allowed"
                    : "bg-neutral-100 border-neutral-200 text-neutral-300 cursor-not-allowed",
          )}
        >
          {isOccupied && (
            <div className="absolute inset-1.5 flex items-center justify-center">
              <OccupiedCarSprite
                spotId={spot.id}
                facing={facing}
                className="h-[78%] w-[78%] max-h-full max-w-full"
              />
            </div>
          )}

          {isReserved && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Clock className="size-3.5 sm:size-4 opacity-50" />
            </div>
          )}

          {isFree && !isSelected && (
            <>
              {spot.isHandicap && (
                <Accessibility className="size-3 sm:size-3.5 mb-0.5 opacity-40" />
              )}
              <span className="font-mono text-[9px] sm:text-[10px] font-semibold">{spot.id}</span>
            </>
          )}

          {isSelected && (
            <>
              <Car className="size-3.5 sm:size-4 mb-0.5" />
              <span className="font-mono text-[9px] sm:text-[10px] font-bold">{spot.id}</span>
            </>
          )}

          {isDisabled && (
            <span className="text-[9px] text-neutral-300">&mdash;</span>
          )}
        </button>
      )
    })}
  </div>
)

const DrivingLane = () => (
  <div className="h-8 sm:h-10 relative flex items-center justify-center my-0.5">
    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center gap-2">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="w-4 sm:w-6 h-[2px] bg-neutral-300/80 rounded-full" />
      ))}
    </div>
    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
      <svg className="size-3 text-neutral-400" viewBox="0 0 12 12" fill="none">
        <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  </div>
)

const SelectedSpotPanel = ({
  spot,
  parkingLotName,
  level,
  pricePerHour,
  paymentType,
  onPaymentTypeChange,
  onBook,
  bookingSubmitting,
}: {
  spot: ParkingSpot
  parkingLotName: string
  level: string
  pricePerHour: number
  paymentType: "money" | "points"
  onPaymentTypeChange: (type: "money" | "points") => void
  onBook: () => void
  bookingSubmitting: boolean
}) => {
  const pointsTotal = pricePerHour * 2
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 p-3 rounded-lg bg-foreground/5">
        <div className="size-10 rounded-lg bg-foreground flex items-center justify-center text-background">
          <Car className="size-5" />
        </div>
        <div>
          <p className="font-semibold text-sm">Место {spot.id}</p>
          <p className="text-xs text-muted-foreground">
            Ряд {spot.row} &middot; Позиция {spot.number}
            {spot.isHandicap && " &middot; Для МГН"}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {[
          ["Парковка", parkingLotName],
          ["Уровень", level],
          ["Тариф", hourlyByn(pricePerHour)],
          ["Бронь", "10 мин"],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium">{value}</span>
          </div>
        ))}
      </div>

      <div className="h-px bg-border" />

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">Способ оплаты</p>
        <div className="grid grid-cols-2 gap-2">
          {([
            { type: "money" as const, icon: CreditCard, label: "Картой" },
            { type: "points" as const, icon: Star, label: "Баллами" },
          ]).map((opt) => (
            <button
              key={opt.type}
              type="button"
              onClick={() => onPaymentTypeChange(opt.type)}
              className={cn(
                "rounded-lg border p-3 text-center text-sm transition-all duration-200",
                paymentType === opt.type
                  ? "border-foreground bg-foreground/5"
                  : "border-transparent bg-muted/50 text-muted-foreground hover:bg-muted",
              )}
            >
              <opt.icon className="size-4 mx-auto mb-1.5" />
              <span className="text-xs">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-border" />

      <div className="space-y-3">
        <div className="flex justify-between items-baseline">
          <span className="text-sm text-muted-foreground">Итого</span>
          <span className="text-xl font-semibold tracking-tight">
            {paymentType === "money" ? withByn(pricePerHour) : `${pointsTotal} баллов`}
          </span>
        </div>
        <Button
          type="button"
          className="w-full"
          disabled={bookingSubmitting}
          onClick={onBook}
        >
          {bookingSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Бронирование…
            </>
          ) : (
            <>
              Забронировать {spot.id}
              <ChevronRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

const ActiveBookingTab = ({ parkingLotId }: { parkingLotId: number }) => {
  const [showQR, setShowQR] = useState(false)
  const [data, setData] = useState<ActiveBookingDto | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch("/api/backend/bookings/active")
      if (r.ok) {
        setData((await r.json()) as ActiveBookingDto)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await fetch("/api/backend/bookings/cancel", { method: "POST" })
      setShowQR(false)
      await load()
    } finally {
      setCancelling(false)
    }
  }

  if (loading && !data) {
    return (
      <div className="flex justify-center items-center gap-2 py-20 text-muted-foreground">
        <Loader2 className="size-6 animate-spin" aria-hidden />
        Загрузка брони…
      </div>
    )
  }

  if (!data?.hasActive) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-muted-foreground">Нет активной брони</p>
        <Button asChild>
          <Link href={`/app/dashboard?tab=booking&lot=${parkingLotId}`}>
            Выбрать место
          </Link>
        </Button>
      </div>
    )
  }

  const createdStr = data.createdAt
    ? new Date(data.createdAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
    : "—"
  const expiresStr = data.expiresAt
    ? new Date(data.expiresAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
    : "—"
  const payLabel =
    data.paymentType === "points" && data.amountPoints
      ? `${data.amountPoints} баллов`
      : data.amountByn
        ? withByn(data.amountByn)
        : "—"

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Текущая бронь</h2>
          <Badge variant="secondary" className="text-xs">
            <span className="size-1.5 rounded-full bg-amber-500 mr-1.5 animate-pulse" />
            Активна
          </Badge>
        </div>

        <div className="rounded-xl border divide-y">
          {[
            ["Парковка", data.parkingLotName ?? "—"],
            ["Место", data.spotId ?? "—"],
            ["Адрес", data.address ?? "—"],
            ["Создана", createdStr],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between px-5 py-3 text-sm">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
          <div className="flex justify-between px-5 py-3 text-sm">
            <span className="text-muted-foreground">Истекает</span>
            <span className="font-medium flex items-center gap-1.5">
              <Timer className="size-3.5 text-amber-500" />
              {expiresStr}
            </span>
          </div>
          <div className="flex justify-between px-5 py-3 text-sm">
            <span className="text-muted-foreground">Оплата</span>
            <span className="font-medium">{payLabel}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="button" className="flex-1" onClick={() => setShowQR(!showQR)}>
            <QrCode className="size-4" />
            {showQR ? "Скрыть QR" : "Показать QR"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={cancelling}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            aria-label="Отменить бронь"
            onClick={() => void handleCancel()}
          >
            <XCircle className="size-4" />
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b">
          <h3 className="font-semibold text-sm">QR-код для въезда</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Покажите на сканере</p>
        </div>
        <div className="p-6 sm:p-8">
          {showQR && data.bookingId ? (
            <div className="space-y-6">
              <div className="flex justify-center overflow-x-auto">
                <ParkingEntryQr
                  bookingId={data.bookingId}
                  size={320}
                  className="max-w-[min(100%,320px)] scale-[0.92] sm:scale-100"
                />
              </div>
              <div className="space-y-2 text-center">
                <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5">
                  <Clock className="size-3 text-amber-500" />
                  <span className="text-xs font-medium">Действует до {expiresStr}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Одноразовый код въезда · коррекция H · логотип в центре
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="size-20 mx-auto mb-4 rounded-xl bg-muted flex items-center justify-center">
                <QrCode className="size-10 text-muted-foreground/15" />
              </div>
              <p className="text-sm text-muted-foreground">Нажмите «Показать QR»</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const pointsLedger = [
  { type: "earn" as const, amount: 45, reason: "Завершение аренды", ref: "#1247", date: "28 мар" },
  { type: "spend" as const, amount: -200, reason: "Оплата брони", ref: "#1248", date: "26 мар" },
  { type: "earn" as const, amount: 30, reason: "Завершение аренды", ref: "#1245", date: "22 мар" },
  { type: "earn" as const, amount: 60, reason: "Завершение аренды", ref: "#1240", date: "18 мар" },
  { type: "spend" as const, amount: -150, reason: "Оплата брони", ref: "#1238", date: "15 мар" },
  { type: "earn" as const, amount: 35, reason: "Завершение аренды", ref: "#1235", date: "10 мар" },
]

const PointsBalanceCard = () => (
  <div className="space-y-4">
    <div className="rounded-xl border bg-foreground p-6 text-background overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-background/60">Ваш баланс</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight">2 450</p>
          <p className="mt-1 text-sm text-background/50">баллов</p>
        </div>
        <div className="relative shrink-0 size-[4.5rem] sm:size-28 pointer-events-none select-none">
          <Image
            src="/coin-xpark.png"
            alt="Монета баллов XPARK"
            fill
            className="object-contain drop-shadow-md"
            sizes="(max-width: 640px) 72px, 112px"
            priority={false}
          />
        </div>
      </div>
      <div className="my-4 h-px bg-background/10" />
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs text-background/40">Получено</p>
          <p className="mt-0.5 font-medium">+3 200</p>
        </div>
        <div>
          <p className="text-xs text-background/40">Потрачено</p>
          <p className="mt-0.5 font-medium">-750</p>
        </div>
      </div>
    </div>
    <div className="space-y-3 rounded-xl border p-5">
      <h3 className="text-sm font-semibold">Как копить</h3>
      <div className="space-y-3 text-xs text-muted-foreground">
        <div className="flex gap-3">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted">
            <Car className="size-3" />
          </div>
          <p>Завершите аренду — получите 5% баллами</p>
        </div>
        <div className="flex gap-3">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted">
            <Star className="size-3" />
          </div>
          <p>Используйте баллы для оплаты бронирований</p>
        </div>
      </div>
    </div>
  </div>
)

const PointsLedgerList = ({
  entries,
  title,
  subtitle,
}: {
  entries: typeof pointsLedger
  title: string
  subtitle?: string
}) => (
  <div className="overflow-hidden rounded-xl border">
    <div className="flex items-center justify-between border-b px-5 py-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      {subtitle ? (
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      ) : null}
    </div>
    <div className="divide-y">
      {entries.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">Нет операций</p>
      ) : (
        entries.map((entry, index) => (
          <div
            key={`${entry.ref}-${index}`}
            className="flex items-center justify-between px-5 py-3.5 transition-colors hover:bg-muted/30"
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg",
                  entry.type === "earn" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500",
                )}
              >
                {entry.type === "earn" ? (
                  <ArrowDownLeft className="size-3.5" />
                ) : (
                  <ArrowUpRight className="size-3.5" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium">{entry.reason}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.ref} &middot; {entry.date}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "text-sm font-semibold tabular-nums",
                entry.type === "earn" ? "text-emerald-600" : "text-red-500",
              )}
            >
              {entry.type === "earn" ? "+" : ""}
              {entry.amount}
            </span>
          </div>
        ))
      )}
    </div>
  </div>
)

const PointsTab = ({ section }: { section: string }) => {
  const view =
    section === "accruals" || section === "debits" ? section : "balance"
  const filtered =
    view === "accruals"
      ? pointsLedger.filter((e) => e.type === "earn")
      : view === "debits"
        ? pointsLedger.filter((e) => e.type === "spend")
        : pointsLedger

  if (view === "balance") {
    return (
      <div className="grid gap-8 lg:grid-cols-3">
        <PointsBalanceCard />
        <div className="lg:col-span-2">
          <PointsLedgerList entries={pointsLedger} title="История баллов" subtitle="Последние" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            {view === "accruals" ? "Начисления" : "Списания"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {view === "accruals"
              ? "Баллы за завершённые аренды и акции"
              : "Оплата бронирований баллами"}
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/app/dashboard?tab=points&section=balance">Баланс и правила</Link>
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <PointsBalanceCard />
        </div>
        <div className="lg:col-span-2">
          <PointsLedgerList
            entries={filtered}
            title={view === "accruals" ? "Начисления" : "Списания"}
            subtitle={`${filtered.length} операций`}
          />
        </div>
      </div>
    </div>
  )
}

const SettingsPanel = ({ activeTab }: { activeTab: SettingsTabId }) => {
  const settingsHref = (id: SettingsTabId) =>
    `/app/dashboard?panel=settings&settingsTab=${id}`

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,220px)_1fr]">
      <nav className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:gap-1" aria-label="Разделы настроек">
        {(
          [
            { id: "profile" as const, label: "Профиль", icon: User },
            { id: "notifications" as const, label: "Уведомления", icon: Bell },
            { id: "security" as const, label: "Безопасность", icon: Shield },
          ] as const
        ).map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className="justify-start gap-2 whitespace-nowrap"
              asChild
            >
              <Link href={settingsHref(item.id)}>
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            </Button>
          )
        })}
      </nav>

      <div className="min-w-0 space-y-6">
        {activeTab === "profile" && (
          <div className="space-y-6 rounded-xl border p-6">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Профиль</h2>
              <p className="text-sm text-muted-foreground">Данные аккаунта XPARK</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="profile-name">Имя и фамилия</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="profile-name" className="pl-10" defaultValue="Пользователь" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-email"
                    type="email"
                    className="pl-10"
                    defaultValue="user@xpark.ru"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-phone">Телефон</Label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="profile-phone" className="pl-10" placeholder="+375 …" />
                </div>
              </div>
            </div>
            <Button>Сохранить профиль</Button>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-6 rounded-xl border p-6">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Уведомления</h2>
              <p className="text-sm text-muted-foreground">Каналы и типы событий</p>
            </div>
            <ul className="divide-y rounded-lg border">
              {[
                { title: "Бронирования", desc: "Подтверждение, напоминание до истечения брони" },
                { title: "Платежи", desc: "Чеки и статусы оплаты" },
                { title: "Акции и баллы", desc: "Начисления, спецпредложения" },
              ].map((row) => (
                <li
                  key={row.title}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{row.title}</p>
                    <p className="text-xs text-muted-foreground">{row.desc}</p>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                    <input type="checkbox" defaultChecked className="size-4 rounded border-input" />
                    Push / email
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === "security" && (
          <div className="space-y-6 rounded-xl border p-6">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Безопасность</h2>
              <p className="text-sm text-muted-foreground">Пароль и вход в аккаунт</p>
            </div>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="pwd-current">Текущий пароль</Label>
                <Input id="pwd-current" type="password" autoComplete="current-password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pwd-new">Новый пароль</Label>
                <Input id="pwd-new" type="password" autoComplete="new-password" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pwd-repeat">Повторите пароль</Label>
                <Input id="pwd-repeat" type="password" autoComplete="new-password" />
              </div>
              <Button>Обновить пароль</Button>
            </div>
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="text-sm font-medium">Двухфакторная аутентификация</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Скоро: вход по коду из приложения-аутентификатора.
              </p>
              <Button variant="outline" size="sm" className="mt-3" disabled>
                Включить 2FA
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const paymentVisaLogoSrc = `/payments/${encodeURIComponent("Visa_Inc._logo_(2021\u2013present).svg")}`
const paymentPayPalIconSrc = "/payments/PayPal_Logo_Icon_2014.svg"

const PaymentMethodBrandLogo = ({
  src,
  imageClassName,
}: {
  src: string
  imageClassName?: string
}) => (
  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 ring-1 ring-border/80">
    <Image
      src={src}
      alt=""
      width={120}
      height={40}
      className={cn("h-7 w-auto max-w-[3.25rem] object-contain object-left", imageClassName)}
      unoptimized
      aria-hidden
    />
  </div>
)

const dashboardPaymentMethods = [
  {
    id: 1,
    icon: <PaymentMethodBrandLogo src={paymentVisaLogoSrc} />,
    label: "Visa •••• 4242",
    description: "Основная карта для парковок",
  },
  {
    id: 2,
    icon: <PaymentMethodBrandLogo src="/payments/mastercard.svg" />,
    label: "Mastercard •••• 8888",
    description: "Дополнительная карта",
  },
  {
    id: 3,
    icon: (
      <PaymentMethodBrandLogo
        src={paymentPayPalIconSrc}
        imageClassName="max-h-9 max-w-[1.85rem] object-center"
      />
    ),
    label: "PayPal",
    description: "Оплата через привязанный кошелёк",
  },
]

const PaymentsTab = () => {
  const bindCardRef = useRef<HTMLDivElement>(null)

  const handleAddPaymentMethod = () => {
    bindCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <PaymentMethodSelector
        title="Способы оплаты"
        actionText="Добавить"
        methods={dashboardPaymentMethods}
        defaultSelectedId={1}
        onActionClick={handleAddPaymentMethod}
        className="max-w-none"
      />

      <div ref={bindCardRef} className="overflow-hidden rounded-xl border">
        <div className="border-b px-5 py-4">
          <h3 className="text-sm font-semibold">Привязать карту</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Данные обрабатывает провайдер</p>
        </div>
        <div className="space-y-4 p-5">
          <div className="space-y-2">
            <Label htmlFor="cardholder" className="text-xs">
              Имя держателя
            </Label>
            <Input id="cardholder" placeholder="IVAN IVANOV" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cardnumber" className="text-xs">
              Номер карты
            </Label>
            <Input
              id="cardnumber"
              placeholder="0000 0000 0000 0000"
              inputMode="numeric"
              className="font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="expiry" className="text-xs">
                Срок
              </Label>
              <Input id="expiry" placeholder="MM / ГГ" className="font-mono" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cvv" className="text-xs">
                CVV
              </Label>
              <Input
                id="cvv"
                placeholder="&bull;&bull;&bull;"
                type="password"
                inputMode="numeric"
                className="font-mono"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Shield className="size-3.5 shrink-0" />
            Мы храним только токен. Данные зашифрованы.
          </div>
          <Button className="w-full">Привязать карту</Button>
        </div>
      </div>
  </div>
  )
}

const bookingHistory = [
  { id: "#1248", lot: "Центральная", spot: "P3", date: "28 мар 2026", status: "completed" as const, price: withByn(300), duration: "2ч" },
  { id: "#1245", lot: "ТЦ Мега", spot: "A12", date: "22 мар 2026", status: "completed" as const, price: withByn(225), duration: "1.5ч" },
  { id: "#1240", lot: "Аэропорт", spot: "B7", date: "18 мар 2026", status: "completed" as const, price: withByn(600), duration: "6ч" },
  { id: "#1238", lot: "Центральная", spot: "P8", date: "15 мар 2026", status: "cancelled" as const, price: "—", duration: "—" },
  { id: "#1235", lot: "Парк Горького", spot: "C4", date: "10 мар 2026", status: "completed" as const, price: withByn(175), duration: "1ч" },
]

const statusConfig = {
  completed: { label: "Завершена", class: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Отменена", class: "bg-red-50 text-red-600 border-red-200" },
  active: { label: "Активна", class: "bg-amber-50 text-amber-700 border-amber-200" },
}

const HistoryTab = () => (
  <div className="rounded-xl border overflow-hidden">
    <div className="px-5 py-4 border-b flex items-center justify-between">
      <h3 className="font-semibold text-sm">История бронирований</h3>
      <span className="text-xs text-muted-foreground">{bookingHistory.length} записей</span>
    </div>
    <div className="divide-y">
      {bookingHistory.map((booking) => (
        <div
          key={booking.id}
          className="flex items-center justify-between px-5 py-3.5 hover:bg-muted/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-muted flex items-center justify-center">
              <Car className="size-4 text-muted-foreground/50" />
            </div>
            <div>
              <p className="text-sm font-medium">
                {booking.lot}
                <span className="text-muted-foreground font-normal"> &middot; {booking.spot}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {booking.date} &middot; {booking.duration}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium tabular-nums hidden sm:block">{booking.price}</span>
            <span className={cn(
              "text-[11px] font-medium px-2 py-0.5 rounded-full border",
              statusConfig[booking.status].class,
            )}>
              {statusConfig[booking.status].label}
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
)
