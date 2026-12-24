"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * 開關: 40×20 (Figma), black when on, grey when off; the white knob slides across. `busy` (處理中): a spinner in the knob,
 * and it can't be toggled again until done.
 */
export function Switch({ className, busy, disabled, ...props }: SwitchPrimitive.Root.Props & { busy?: boolean }) {
  return (
    <SwitchPrimitive.Root
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(
        "relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-neutral-200 p-px transition-colors outline-offset-2 data-checked:bg-black data-disabled:cursor-not-allowed",
        disabled && "opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="flex size-[18px] items-center justify-center rounded-full bg-white shadow-sm transition-transform data-checked:translate-x-5">
        {busy && <Loader2 aria-hidden className="size-3 animate-spin text-neutral-500" strokeWidth={2} />}
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}
