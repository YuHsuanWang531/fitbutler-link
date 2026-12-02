"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Plus, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useMediaQuery } from "@/hooks/use-media-query"
import { addCreditCard, isCardCvc, isCardExpiry, isCardNumber, useCreditCards } from "@/lib/credit-cards"

/**
 * 付款方式 → 信用卡: saved cards as small card tiles in a row that scrolls sideways (picked one with a black border and ✓), ending
 * with a ＋ tile for 新增信用卡 (a bottom sheet; a centred dialog from md up), which adds and picks the new card.
 */
export function CreditCardField({ value, onChange }: { value: string | null; onChange(id: string): void }) {
  const cards = useCreditCards()
  const [adding, setAdding] = useState(false)
  const row = useRef<HTMLDivElement>(null)

  // Bring the picked card into view (e.g. one just added at the end of the row).
  useEffect(() => {
    if (!value) return
    row.current
      ?.querySelector(`[data-card="${value}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" })
  }, [value, cards])

  return (
    <>
      {/* Bleeds to the edges of the expanded 信用卡 box so the tiles slide under them. */}
      <div
        ref={row}
        className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div role="radiogroup" aria-label="信用卡" className="flex gap-2">
          {cards.map((card) => {
            const selected = card.id === value
            return (
              <button
                key={card.id}
                data-card={card.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${card.brand} 末四碼 ${card.last4}，有效期限 ${card.expiry}`}
                onClick={() => onChange(card.id)}
                className={cn(
                  "flex h-20 w-32 shrink-0 snap-start flex-col justify-between rounded-[10px] border bg-white p-3 text-left text-black",
                  selected ? "border-black" : "border-neutral-200"
                )}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-sm leading-5 font-medium">{card.brand}</span>
                  {/* ✓ on the picked card; an empty circle on the others. */}
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full",
                      selected ? "bg-black text-white" : "border border-neutral-300"
                    )}
                  >
                    {selected && <Check className="size-3.5" strokeWidth={2.5} />}
                  </span>
                </span>
                <span className="flex items-end justify-between text-xs leading-4">
                  <span>•••• {card.last4}</span>
                  <span className="text-neutral-500">{card.expiry}</span>
                </span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          aria-label="新增信用卡"
          onClick={() => setAdding(true)}
          className="flex h-20 w-20 shrink-0 snap-start items-center justify-center rounded-[10px] border border-dashed border-neutral-300 text-black hover:bg-neutral-50"
        >
          <Plus aria-hidden className="size-5" strokeWidth={1.75} />
        </button>
      </div>
      <AddCardDialog
        open={adding}
        onOpenChange={setAdding}
        onAdded={(id) => {
          onChange(id)
          setAdding(false)
        }}
      />
    </>
  )
}

type Draft = { number: string; expiry: string; cvc: string }
const EMPTY: Draft = { number: "", expiry: "", cvc: "" }
const ERRORS: Record<keyof Draft, string> = {
  number: "請輸入正確的卡號",
  expiry: "請輸入正確的有效期限",
  cvc: "請輸入正確的安全碼",
}

/** 卡號 grouped by 4, 有效期限 as MM/YY. */
const formatNumber = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ")
const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function AddCardDialog({
  open,
  onOpenChange,
  onAdded,
}: {
  open: boolean
  onOpenChange(open: boolean): void
  onAdded(id: string): void
}) {
  const [draft, setDraft] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({})
  const [save, setSave] = useState(true)
  const isDesktop = useMediaQuery("(min-width: 768px)")
  // Each time it opens, start empty.
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDraft(EMPTY)
      setErrors({})
      setSave(true)
    }
  }

  const submit = () => {
    const next: Partial<Record<keyof Draft, string>> = {}
    if (!isCardNumber(draft.number)) next.number = ERRORS.number
    if (!isCardExpiry(draft.expiry)) next.expiry = ERRORS.expiry
    if (!isCardCvc(draft.cvc)) next.cvc = ERRORS.cvc
    setErrors(next)
    if (Object.keys(next).length > 0) return
    onAdded(addCreditCard(draft.number, draft.expiry, save).id)
  }

  const input = (key: keyof Draft, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`card-${key}`} className="text-sm font-medium">
        {label}
        <span className="ml-0.5 text-destructive" aria-hidden>
          *
        </span>
      </label>
      <input
        id={`card-${key}`}
        required
        value={draft[key]}
        onChange={(e) => {
          const raw = e.target.value
          const value =
            key === "number"
              ? formatNumber(raw)
              : key === "expiry"
                ? formatExpiry(raw)
                : raw.replace(/\D/g, "").slice(0, 4)
          setDraft((d) => ({ ...d, [key]: value }))
          setErrors((e) => ({ ...e, [key]: undefined }))
        }}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `card-${key}-error` : undefined}
        className={cn(
          "h-11 w-full rounded-[10px] border px-3.5 text-base outline-none placeholder:text-neutral-400 focus:border-black",
          errors[key] ? "border-destructive" : "border-neutral-200"
        )}
        {...props}
      />
      {errors[key] && (
        <p id={`card-${key}-error`} className="text-sm leading-5 text-destructive">
          {errors[key]}
        </p>
      )}
    </div>
  )

  const body = (Header: typeof SheetHeader, Title: typeof SheetTitle, Close: typeof SheetClose) => (
    <>
      <Header className="relative shrink-0 items-center px-12 pt-5 pb-4 text-center">
        <Title className="text-lg leading-7 font-medium">新增信用卡</Title>
        <Close aria-label="關閉" className="absolute top-5 right-4 text-neutral-950">
          <XIcon className="size-6" strokeWidth={1.5} />
        </Close>
      </Header>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-4 pb-4">
        {input("number", "卡號", {
          inputMode: "numeric",
          autoComplete: "cc-number",
          placeholder: "0000 0000 0000 0000",
        })}
        <div className="grid grid-cols-2 gap-3">
          {input("expiry", "有效期限", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM/YY" })}
          {input("cvc", "安全碼", { inputMode: "numeric", autoComplete: "cc-csc", placeholder: "CVC" })}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm leading-5">
          <input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="peer sr-only" />
          <span
            aria-hidden
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded border peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50",
              save ? "border-black bg-black text-white" : "border-neutral-300"
            )}
          >
            {save && <Check className="size-3" strokeWidth={3} />}
          </span>
          儲存卡片下次結帳即可使用
        </label>
      </div>
      <div className="shrink-0 px-4 pt-2 pb-4">
        <Button className="h-11 w-full rounded-[10px] text-sm" onClick={submit}>
          新增
        </Button>
      </div>
    </>
  )

  return isDesktop ? (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="flex max-h-[85dvh] flex-col gap-0 p-0 sm:max-w-[500px]"
      >
        {body(DialogHeader, DialogTitle, DialogClose)}
      </DialogContent>
    </Dialog>
  ) : (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        aria-describedby={undefined}
        className="max-h-[90dvh] gap-0 rounded-t-[10px] pb-[env(safe-area-inset-bottom)]"
      >
        {body(SheetHeader, SheetTitle, SheetClose)}
      </SheetContent>
    </Sheet>
  )
}
