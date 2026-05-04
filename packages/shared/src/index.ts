/** Контракты JSON API XPARK (фронт ↔ ASP.NET). */

export type ParkingLotType = "outdoor" | "indoor" | "ev"

export type SpotStatus = "free" | "occupied" | "reserved" | "disabled"

export interface ParkingLotDto {
  id: number
  name: string
  address: string
  distance: string
  price: number
  freeSpots: number
  totalSpots: number
  rating: number
  type: ParkingLotType
  lat: number
  lng: number
  level: string
}

export interface ParkingSpotDto {
  id: string
  row: string
  number: number
  status: SpotStatus
  isHandicap: boolean
}

export interface AuthResponseDto {
  accessToken: string
  expiresInSeconds: number
}

export interface MeResponseDto {
  id: string
  email: string
  name: string
  pointsBalance: number
  bookingsCount: number
  savedByn: number
}

export interface CreateBookingRequestDto {
  parkingLotId: number
  spotId: string
  paymentType: "money" | "points"
}

export interface BookingCreatedDto {
  bookingId: string
  parkingLotId: number
  spotId: string
  paymentType: string
}

export interface ActiveBookingDto {
  hasActive: boolean
  bookingId?: string
  parkingLotId?: number
  parkingLotName?: string
  address?: string
  spotId?: string
  level?: string
  paymentType?: string
  amountByn?: number
  amountPoints?: number
  createdAt?: string
  expiresAt?: string
}
