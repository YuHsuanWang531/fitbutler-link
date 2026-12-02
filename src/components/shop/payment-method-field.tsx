"use client"

import { cn } from "@/lib/utils"
import { CreditCardField } from "@/components/shop/credit-card-field"
import { PAY_VIA, PAY_VIA_LABELS, type PayVia } from "@/lib/pay-via"

/**
 * 付款方式 on the 下一步 page: Apple Pay, LINE Pay and 信用卡 as radio cards (like 發票開立方式). Picking 信用卡
 * expands the saved cards and 新增信用卡.
 */
export function PaymentMethodField({
  via,
  onViaChange,
  cardId,
  onCardChange,
}: {
  via: PayVia | null
  onViaChange(via: PayVia): void
  cardId: string | null
  onCardChange(id: string): void
}) {
  return (
    <div role="radiogroup" aria-labelledby="plan-pay-via-label" className="flex flex-col gap-2">
      {PAY_VIA.map((v) => {
        const selected = v === via
        return (
          <div key={v} className={cn("rounded-[10px] border", selected ? "border-black" : "border-neutral-200")}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onViaChange(v)}
              className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-sm"
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border",
                  selected ? "border-[5px] border-black" : "border-neutral-300"
                )}
              />
              <span className="flex-1">{PAY_VIA_LABELS[v]}</span>
            </button>
            {selected && v === "card" && (
              <div className="border-t border-neutral-100 px-4 pt-3 pb-4">
                <CreditCardField value={cardId} onChange={onCardChange} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
