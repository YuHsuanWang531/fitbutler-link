"use client"

import { useEffect, useState } from "react"

import { mockDelay } from "@/lib/mock-delay"
import { useRefreshTick } from "@/lib/refresh"

/**
 * Shows `skeleton` while the (mock) data loads: on mount, whenever a value in `deps` changes (a tab, filter or
 * sort), and on pull-to-refresh. Stand-in for real fetching; with the real API, render the skeleton while the
 * request is pending instead.
 */
export function MockLoader({
  skeleton,
  deps = [],
  children,
}: {
  skeleton: React.ReactNode
  deps?: unknown[]
  children: React.ReactNode
}) {
  const tick = useRefreshTick()
  const key = JSON.stringify([...deps, tick])
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    mockDelay().then(() => alive && setLoadedKey(key))
    return () => {
      alive = false
    }
  }, [key])

  if (loadedKey !== key) {
    return (
      // display: contents, so the skeleton sits in the parent's flex/grid layout like the content would.
      <div role="status" aria-label="載入中" className="contents">
        {skeleton}
      </div>
    )
  }
  return children
}
