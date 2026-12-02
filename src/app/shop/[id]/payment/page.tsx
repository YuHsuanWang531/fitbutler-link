import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { PaymentFlow, type PaymentQuery } from "@/components/shop/payment-flow"
import { getPaymentOptions, getPlan, getPlanDetail } from "@/lib/shop-plan-detail"

export const metadata: Metadata = { title: "付款" }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<PaymentQuery> }

/** 6.4 付款: 處理付款中 → 交易結果 (成功／失敗). Without a payment option there's nothing to pay: back to the plan. */
export default async function PaymentPage({ params, searchParams }: Props) {
  const { id } = await params
  const plan = getPlan(id)
  if (!plan) notFound()
  const query = await searchParams
  const option = getPaymentOptions(plan, getPlanDetail(plan)).find((o) => o.id === query.pay)
  if (!option) redirect(`/shop/${id}`)
  return <PaymentFlow planId={id} option={option} query={query} />
}
