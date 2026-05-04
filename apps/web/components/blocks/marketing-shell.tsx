"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Header } from "@/components/blocks/header"
import { Footer } from "@/components/blocks/footer"

type MarketingNewsOverlayContextValue = {
  overlayActive: boolean
  registerNewsOverlay: () => void
  unregisterNewsOverlay: () => void
}

const MarketingNewsOverlayContext = createContext<MarketingNewsOverlayContextValue | null>(
  null,
)

export const useMarketingNewsOverlay = () =>
  useContext(MarketingNewsOverlayContext)

export const MarketingShell = ({ children }: { children: ReactNode }) => {
  const countRef = useRef(0)
  const [overlayActive, setOverlayActive] = useState(false)

  const registerNewsOverlay = useCallback(() => {
    countRef.current += 1
    if (countRef.current === 1) {
      setOverlayActive(true)
    }
  }, [])

  const unregisterNewsOverlay = useCallback(() => {
    countRef.current = Math.max(0, countRef.current - 1)
    if (countRef.current === 0) {
      setOverlayActive(false)
    }
  }, [])

  const value = useMemo(
    () => ({
      overlayActive,
      registerNewsOverlay,
      unregisterNewsOverlay,
    }),
    [overlayActive, registerNewsOverlay, unregisterNewsOverlay],
  )

  return (
    <MarketingNewsOverlayContext.Provider value={value}>
      <Header />
      {children}
      <Footer />
    </MarketingNewsOverlayContext.Provider>
  )
}
