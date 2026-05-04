"use client"

import { useCallback, useEffect, useState } from "react"
import dynamic from "next/dynamic"
import {
  Search,
  MapPin,
  Star,
  Filter,
  ChevronRight,
  Loader2,
} from "lucide-react"
import type { ParkingLotDto } from "@xpark/shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { hourlyByn } from "@/lib/currency"
import Link from "next/link"

const LeafletParkingMap = dynamic(
  () =>
    import("@/components/find/parking-map").then((mod) => ({
      default: mod.ParkingMap,
    })),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-full min-h-[400px] w-full items-center justify-center bg-muted/30 text-xs text-muted-foreground"
        aria-hidden
      >
        Загрузка карты…
      </div>
    ),
  },
)

const typeLabels: Record<string, string> = {
  outdoor: "Открытая",
  indoor: "Крытая",
  ev: "EV-зарядка",
}

const FindParkingPage = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [selectedLot, setSelectedLot] = useState<number | null>(null)
  const [lots, setLots] = useState<ParkingLotDto[]>([])
  const [loadState, setLoadState] = useState<"loading" | "ok" | "error">("loading")

  const loadLots = useCallback(async () => {
    setLoadState("loading")
    try {
      const res = await fetch("/api/backend/parking-lots")
      if (!res.ok) throw new Error("failed")
      const data = (await res.json()) as ParkingLotDto[]
      setLots(data)
      setLoadState("ok")
    } catch {
      setLoadState("error")
    }
  }, [])

  useEffect(() => {
    void loadLots()
  }, [loadLots])

  const filteredLots = lots.filter((lot) => {
    const matchesSearch =
      lot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lot.address.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = !selectedType || lot.type === selectedType
    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Найти парковку</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ближайшие парковки с доступными местами (данные с API)
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
          <Input
            placeholder="Название или адрес..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <Button
            variant={selectedType === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedType(null)}
          >
            <Filter className="size-3.5" />
            Все
          </Button>
          {Object.entries(typeLabels).map(([key, label]) => (
            <Button
              key={key}
              variant={selectedType === key ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType(selectedType === key ? null : key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {loadState === "loading" ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" aria-hidden />
          Загрузка парковок…
        </div>
      ) : null}

      {loadState === "error" ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center text-sm">
          <p className="text-destructive font-medium">Не удалось загрузить список</p>
          <p className="text-muted-foreground mt-1">Убедитесь, что API запущен (dotnet run) и XPARK_API_URL верен.</p>
          <Button className="mt-4" size="sm" onClick={() => void loadLots()}>
            Повторить
          </Button>
        </div>
      ) : null}

      {loadState === "ok" ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
            {filteredLots.length === 0 ? (
              <div className="text-center py-16">
                <MapPin className="size-8 mx-auto text-muted-foreground/20 mb-3" />
                <p className="text-sm text-muted-foreground">Ничего не найдено</p>
              </div>
            ) : (
              filteredLots.map((lot) => (
                <ParkingCard
                  key={lot.id}
                  lot={lot}
                  isSelected={selectedLot === lot.id}
                  onClick={() => setSelectedLot(selectedLot === lot.id ? null : lot.id)}
                />
              ))
            )}
          </div>

          <div className="lg:col-span-3 overflow-hidden rounded-xl border">
            <div className="relative h-[400px] min-h-[400px] bg-muted/20 lg:h-[min(560px,calc(100vh-280px))]">
              <LeafletParkingMap
                lots={filteredLots}
                selectedLotId={selectedLot}
                onMarkerClick={(id) =>
                  setSelectedLot((prev) => (prev === id ? null : id))
                }
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default FindParkingPage

const ParkingCard = ({
  lot,
  isSelected,
  onClick,
}: {
  lot: ParkingLotDto
  isSelected: boolean
  onClick: () => void
}) => {
  const occupancy = ((lot.totalSpots - lot.freeSpots) / lot.totalSpots) * 100

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-xl border p-4 transition-all duration-200",
        isSelected
          ? "border-foreground shadow-sm"
          : "hover:border-foreground/20",
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-medium text-sm">{lot.name}</h3>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <MapPin className="size-3" />
            {lot.address}
          </p>
        </div>
        <Badge variant="secondary" className="text-[10px] shrink-0">
          {lot.distance}
        </Badge>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Star className="size-3 fill-current" />
            {lot.rating}
          </span>
          <span>{typeLabels[lot.type] ?? lot.type}</span>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold">{hourlyByn(lot.price)}</p>
          <p className={cn(
            "text-[11px]",
            lot.freeSpots <= 5 ? "text-red-500" : "text-muted-foreground",
          )}
          >
            {lot.freeSpots}/{lot.totalSpots} свободно
          </p>
        </div>
      </div>

      <div className="mt-3 h-1 rounded-full bg-muted overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            occupancy > 80 ? "bg-red-400" : occupancy > 50 ? "bg-amber-400" : "bg-foreground/20",
          )}
          style={{ width: `${occupancy}%` }}
        />
      </div>

      {isSelected && (
        <div className="mt-3 pt-3 border-t">
          <Button asChild size="sm" className="w-full">
            <Link href={`/app/dashboard?tab=booking&lot=${lot.id}`}>
              Забронировать
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}
    </button>
  )
}
