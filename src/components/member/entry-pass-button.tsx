"use client"

import { useCallback, useState } from "react"
import { ScanLine } from "lucide-react"

import { EntryPassCard } from "@/components/member/entry-pass-card"

// Floats 16px above the floating tab bar (8px gap + 72px bar) and from the right edge.
const bottom = "bottom-[calc(84px+max(8px,calc(env(safe-area-inset-bottom)_-_16px)))]"

export function EntryPassButton() {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <button
        type="button"
        aria-label="進出場條碼"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`fixed right-4 ${bottom} z-10 flex size-16 items-center justify-center rounded-full bg-(--brand-accent) text-(--brand-on-accent) shadow-[0_10px_15px_-3px_rgb(0_0_0/0.1)] md:hidden`}
      >
        <ScanLine className="size-6" strokeWidth={1.5} />
      </button>
      {/* As in Figma, the card opens over the button, anchored to its bottom-right corner. */}
      {open && <EntryPassCard onClose={close} className={`right-4 ${bottom} origin-bottom-right md:hidden`} />}
    </>
  )
}
