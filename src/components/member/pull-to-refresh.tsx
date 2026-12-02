"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { RotateCw } from "lucide-react"

import { cn } from "@/lib/utils"
import { MOCK_DELAY_MS } from "@/lib/mock-delay"
import { requestRefresh } from "@/lib/refresh"

/** Pull distance (after damping) that triggers a refresh, and the most the indicator travels. */
const TRIGGER = 64
const MAX_PULL = 96

/** Pages with forms or a running payment: a refresh would throw away what's typed, so no pull-to-refresh. */
function refreshable(pathname: string) {
  return !/^\/login|^\/shop\/[^/]+\/(checkout|contract|payment)/.test(pathname)
}

/** Whether the touch started somewhere a downward drag belongs to something else (a scrolled box, a handle). */
function claimedElsewhere(target: EventTarget | null) {
  if (document.querySelector("[role=dialog]")) return true
  for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
    const style = getComputedStyle(el)
    if (style.touchAction === "none" || style.touchAction === "pan-x") return true
    if (el.scrollTop > 0 && /auto|scroll/.test(style.overflowY)) return true
  }
  return false
}

/**
 * Phone pull-to-refresh: drag down at the top of the page, let go past TRIGGER, and every loader on the page reloads
 * (showing its skeleton) while the server data refreshes. The spinner drops in under the header.
 */
export function PullToRefresh() {
  const pathname = usePathname()
  const router = useRouter()
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  /** While a finger is down the indicator follows it; on release it eases back (or to the refresh spot). */
  const [dragging, setDragging] = useState(false)
  const start = useRef<number | null>(null)
  const pullRef = useRef(0)
  const enabled = refreshable(pathname)

  useEffect(() => {
    if (!enabled || refreshing) return
    const setBoth = (v: number) => {
      pullRef.current = v
      setPull(v)
    }
    const onStart = (e: TouchEvent) => {
      start.current =
        window.innerWidth < 768 && window.scrollY <= 0 && e.touches.length === 1 && !claimedElsewhere(e.target)
          ? e.touches[0].clientY
          : null
      setDragging(start.current !== null)
    }
    const onMove = (e: TouchEvent) => {
      if (start.current === null) return
      const dy = e.touches[0].clientY - start.current
      if (window.scrollY > 0 || dy <= 0) return setBoth(0)
      setBoth(Math.min(dy * 0.5, MAX_PULL))
    }
    const onEnd = () => {
      if (start.current === null) return
      start.current = null
      setDragging(false)
      if (pullRef.current >= TRIGGER) {
        setRefreshing(true)
        requestRefresh()
        router.refresh()
        window.setTimeout(() => {
          setRefreshing(false)
          setBoth(0)
        }, MOCK_DELAY_MS)
      } else {
        setBoth(0)
      }
    }
    window.addEventListener("touchstart", onStart, { passive: true })
    window.addEventListener("touchmove", onMove, { passive: true })
    window.addEventListener("touchend", onEnd)
    window.addEventListener("touchcancel", onEnd)
    return () => {
      window.removeEventListener("touchstart", onStart)
      window.removeEventListener("touchmove", onMove)
      window.removeEventListener("touchend", onEnd)
      window.removeEventListener("touchcancel", onEnd)
    }
  }, [enabled, refreshing, router])

  const offset = refreshing ? TRIGGER : pull
  if (!enabled) return null
  return (
    <div
      aria-hidden={!refreshing}
      role={refreshing ? "status" : undefined}
      aria-label={refreshing ? "重新整理中" : undefined}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-[calc(61px+env(safe-area-inset-top))] z-40 flex justify-center md:hidden",
        !dragging && "transition-[transform,opacity] duration-200",
        offset === 0 && "opacity-0"
      )}
      style={{ transform: `translateY(${offset - 40}px)` }}
    >
      <span className="flex size-10 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-[0_4px_6px_-1px_rgb(0_0_0/0.1)]">
        <RotateCw
          className={cn("size-5 text-black", refreshing && "animate-spin")}
          strokeWidth={1.5}
          style={
            refreshing ? undefined : { transform: `rotate(${(pull / TRIGGER) * 270}deg)`, opacity: pull / TRIGGER }
          }
        />
      </span>
    </div>
  )
}
