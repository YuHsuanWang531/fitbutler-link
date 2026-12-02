"use client"

import { useEffect, useState } from "react"

/** Fired by pull-to-refresh; every loader on the page reloads its data. */
const REFRESH_EVENT = "app:refresh"

export function requestRefresh() {
  window.dispatchEvent(new Event(REFRESH_EVENT))
}

/** A counter that goes up on every pull-to-refresh, to put in a loader's deps. */
export function useRefreshTick() {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const bump = () => setTick((t) => t + 1)
    window.addEventListener(REFRESH_EVENT, bump)
    return () => window.removeEventListener(REFRESH_EVENT, bump)
  }, [])
  return tick
}
