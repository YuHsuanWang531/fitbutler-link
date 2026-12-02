"use client"

import { useCallback, useEffect, useState } from "react"
import { QRCodeSVG } from "qrcode.react"

import { cn } from "@/lib/utils"

// How long one 進出場條碼 stays valid. Mock value; the real one should come from the API with the token.
const VALID_SECONDS = 5 * 60

function newToken() {
  return `FB-ENTRY-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function mmss(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

/**
 * The 進出場條碼 itself: QR (dimmed with 條碼已過期 once the countdown runs out), 剩餘時間 and 重新產生. Starts with a fresh
 * code and a full countdown each time it mounts. Used by the mobile popover and the md+ 進出場 page.
 */
export function EntryPass({ qrSize = 230, className }: { qrSize?: number; className?: string }) {
  const [token, setToken] = useState(newToken)
  const [expiresAt, setExpiresAt] = useState(() => Date.now() + VALID_SECONDS * 1000)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const left = Math.max(0, Math.ceil((expiresAt - now) / 1000))
  const expired = left === 0

  const regenerate = () => {
    setToken(newToken())
    setExpiresAt(Date.now() + VALID_SECONDS * 1000)
    setNow(Date.now())
  }

  return (
    <div className={cn("flex flex-col gap-4", className)} style={{ width: qrSize }}>
      <div className="relative border border-neutral-200" style={{ width: qrSize, height: qrSize }}>
        <QRCodeSVG
          value={token}
          size={qrSize - 2}
          marginSize={2}
          className={cn("size-full transition-opacity", expired && "opacity-10")}
        />
        {expired && (
          <p className="absolute inset-0 flex items-center justify-center text-sm leading-5 text-black">條碼已過期</p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-center text-sm leading-5 text-muted-foreground" aria-live="polite">
          剩餘時間 {mmss(left)}
        </p>
        <button
          type="button"
          onClick={regenerate}
          className="rounded-[10px] border border-neutral-200 bg-white px-4 py-2 text-sm leading-5 text-black hover:bg-neutral-50"
        >
          重新產生
        </button>
      </div>
    </div>
  )
}

// Figma 進出場條碼 popover (mobile): title over the 進出場條碼. Mounted only while open.
export function EntryPassCard({ onClose, className }: { onClose: () => void; className?: string }) {
  // Closing plays the grow animation in reverse; the parent unmounts the card once it ends.
  const [closing, setClosing] = useState(false)
  const close = useCallback(() => setClosing(true), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [close])

  return (
    <>
      {/* Tapping anywhere outside the card closes it. */}
      <div aria-hidden="true" className="fixed inset-0 z-40" onClick={close} />
      <div
        role="dialog"
        aria-label="進出場條碼"
        onAnimationEnd={(e) => closing && e.target === e.currentTarget && onClose()}
        className={cn(
          // Grows out of the corner it's anchored to (set transform-origin via className) with a slight overshoot.
          "animate-in fade-in-0 zoom-in-[0.2] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]",
          closing && "animate-out fade-out-0 zoom-out-[0.2] duration-200 ease-in fill-mode-forwards",
          "fixed z-50 flex flex-col gap-4 rounded-[10px] border border-neutral-200 bg-white p-4 shadow-[0_10px_15px_-3px_rgb(0_0_0/0.1)]",
          className
        )}
      >
        <p className="text-center text-base leading-6 font-medium text-black">進出場條碼</p>
        <EntryPass />
      </div>
    </>
  )
}
