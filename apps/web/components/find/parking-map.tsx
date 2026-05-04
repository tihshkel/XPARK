"use client"

import { useEffect, useMemo } from "react"
import L from "leaflet"
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet"
import { cn } from "@/lib/utils"
import "leaflet/dist/leaflet.css"

export type ParkingMapLot = {
  id: number
  name: string
  address: string
  lat: number
  lng: number
}

const LOGO_SRC = "/logo-xpark.svg"

const cartoDarkAttribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'

/** Маркер: компактный логотип XPARK + маленький хвост */
const createXparkLotIcon = (selected: boolean) =>
  L.divIcon({
    className: "xpark-lot-marker",
    html: `
      <div class="xpark-lot-marker__pin${selected ? " xpark-lot-marker__pin--selected" : ""}">
        <span class="xpark-lot-marker__disc">
          <img src="${LOGO_SRC}" alt="" width="11" height="12" class="xpark-lot-marker__logo" />
        </span>
      </div>
    `,
    iconSize: [26, 30],
    iconAnchor: [13, 28],
    popupAnchor: [0, -24],
  })

const MapViewController = ({
  lots,
  selectedLotId,
}: {
  lots: ParkingMapLot[]
  selectedLotId: number | null
}) => {
  const map = useMap()

  useEffect(() => {
    if (lots.length === 0) return

    if (selectedLotId !== null) {
      const lot = lots.find((l) => l.id === selectedLotId)
      if (!lot) return
      map.flyTo([lot.lat, lot.lng], 14, { duration: 0.45 })
      return
    }

    const bounds = L.latLngBounds(lots.map((l) => [l.lat, l.lng] as L.LatLngTuple))
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 })
    }
  }, [lots, selectedLotId, map])

  return null
}

export const ParkingMap = ({
  lots,
  selectedLotId,
  onMarkerClick,
  className,
}: {
  lots: ParkingMapLot[]
  selectedLotId: number | null
  onMarkerClick?: (id: number) => void
  className?: string
}) => {
  const defaultCenter: L.LatLngTuple = [55.7558, 37.6173]
  const defaultZoom = 11

  const iconByLotId = useMemo(() => {
    const map = new Map<number, L.DivIcon>()
    for (const lot of lots) {
      map.set(lot.id, createXparkLotIcon(selectedLotId === lot.id))
    }
    return map
  }, [lots, selectedLotId])

  if (lots.length === 0) {
    return (
      <div
        className={cn(
          "flex h-full min-h-[400px] items-center justify-center bg-[#0c0c0f] text-sm text-zinc-400",
          className,
        )}
      >
        Нет парковок для отображения
      </div>
    )
  }

  return (
    <MapContainer
      center={defaultCenter}
      zoom={defaultZoom}
      className={cn(
        "xpark-leaflet-dark z-0 h-full min-h-[400px] w-full rounded-[inherit]",
        className,
      )}
      scrollWheelZoom
    >
      <TileLayer
        attribution={cartoDarkAttribution}
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
      />
      {lots.map((lot) => (
        <Marker
          key={lot.id}
          position={[lot.lat, lot.lng]}
          icon={iconByLotId.get(lot.id) ?? createXparkLotIcon(false)}
          eventHandlers={
            onMarkerClick ? { click: () => onMarkerClick(lot.id) } : undefined
          }
        >
          <Popup>
            <div className="xpark-map-popup-title">{lot.name}</div>
            <div className="xpark-map-popup-address">{lot.address}</div>
          </Popup>
        </Marker>
      ))}
      <MapViewController lots={lots} selectedLotId={selectedLotId} />
    </MapContainer>
  )
}
