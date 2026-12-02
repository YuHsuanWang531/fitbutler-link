"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { MemberMain } from "@/components/member/member-main"
import { MemberPageHeader } from "@/components/member/member-page-header"
import { PaymentIllustration } from "@/components/shop/payment-illustration"
import { failReason, newOrderNumber, paymentLines, resolvePayment, type PaymentResult } from "@/lib/payment-result"
import { isPayVia } from "@/lib/pay-via"
import type { PaymentOption } from "@/lib/shop-plan-detail"

export type PaymentQuery = {
  pay?: string
  date?: string
  venues?: string
  teacher?: string
  /** 付款方式 picked on the 下一步 page. */
  via?: string
  card?: string
  /** Last 4 digits of the card paid with (the card itself may be gone: unsaved cards are dropped after checkout). */
  card4?: string
  result?: string
  order?: string
}

const RESULTS: PaymentResult[] = ["success", "fail", "phone"]

/**
 * 付款: 處理付款中… while the (mock) charge runs, then 交易結果. The outcome and 訂單編號 go into the URL with
 * replace, so a reload shows the result instead of charging again. Free plans skip the processing screen.
 */
export function PaymentFlow({ planId, option, query }: { planId: string; option: PaymentOption; query: PaymentQuery }) {
  const router = useRouter()
  const via = isPayVia(query.via) ? query.via : null
  const card4 = query.card4 ?? null
  const result = RESULTS.find((r) => r === query.result) ?? null

  useEffect(() => {
    if (result) return
    const finish = () => {
      const next = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => !!e[1]))
      next.set("result", resolvePayment(option, via, card4))
      next.set("order", newOrderNumber())
      router.replace(`/shop/${planId}/payment?${next}`, { scroll: false })
    }
    if (option.method === "card" && option.lines.every((l) => l.amount === 0)) return finish()
    // 處理期間請勿離開或關閉此頁面: the browser asks before closing or reloading.
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    const timer = setTimeout(finish, 2000)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("beforeunload", warn)
    }
  }, [result, option, via, card4, planId, query, router])

  if (!result) {
    return (
      <>
        <MemberPageHeader title="付款" back={false} />
        <MemberMain className="md:pb-0">
          <div
            role="status"
            className="flex min-h-[calc(100dvh-61px-env(safe-area-inset-top))] flex-col items-center justify-center gap-3 px-6 text-center md:min-h-[calc(100dvh-106px)]"
          >
            <PaymentIllustration kind={option.method === "card" ? "online" : "wallet"} state="pending" />
            <p className="mt-1 text-2xl leading-8 font-medium">處理付款中…</p>
            <p className="text-sm leading-5 text-muted-foreground">請稍候，處理期間請勿離開或關閉此頁面</p>
          </div>
        </MemberMain>
      </>
    )
  }

  const success = result === "success"
  const free = option.method === "card" && option.lines.every((l) => l.amount === 0)
  const { method, amount } = paymentLines(option, via, card4)
  const rows: [string, string][] = success
    ? [
        ["訂單編號", query.order ?? ""],
        ["付款方式", method],
        ["付款金額", amount],
      ]
    : result === "phone"
      ? [["失敗原因", failReason(option, result)]]
      : [
          ["失敗原因", failReason(option, result)],
          ["付款方式", method],
          ["付款金額", amount],
        ]

  return (
    <>
      <MemberPageHeader title="交易結果" back={false} />
      <MemberMain className="md:pb-0">
        <div className="flex min-h-[calc(100dvh-61px-env(safe-area-inset-top))] flex-col md:min-h-[calc(100dvh-106px)]">
          <div className="flex flex-1 flex-col items-center px-4 pt-10 pb-8 lg:px-6">
            <PaymentIllustration
              kind={free ? "member" : option.method === "card" ? "online" : "wallet"}
              state={success ? "success" : "fail"}
            />
            <h1 className="mt-4 text-2xl leading-8 font-medium">{success ? "付款成功！" : "付款失敗！"}</h1>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              {success ? "方案已加入你的會籍" : "請確認付款資訊後重新結帳"}
            </p>
            <dl className="mt-8 flex w-full flex-col text-sm leading-5">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-neutral-200 py-3 first:border-t">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="sticky bottom-0 z-10 border-t border-neutral-200 bg-white px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] md:bottom-[25px] md:pb-3 lg:px-6">
            <Link
              href={success ? "/me#membership" : `/shop/${planId}`}
              replace
              className="flex h-11 w-full items-center justify-center rounded-[10px] bg-primary text-sm text-primary-foreground hover:bg-primary/80"
            >
              {success ? "查看會籍" : "重新結帳"}
            </Link>
          </div>
        </div>
      </MemberMain>
    </>
  )
}
