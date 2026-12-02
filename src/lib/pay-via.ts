/** How a card-type plan (一次付清／定期定額) gets paid on the 下一步 page. Mock until the payment provider is in. */
export type PayVia = "applepay" | "linepay" | "card"

export const PAY_VIA: PayVia[] = ["applepay", "linepay", "card"]

export const PAY_VIA_LABELS: Record<PayVia, string> = {
  applepay: "Apple Pay",
  linepay: "LINE Pay",
  card: "信用卡",
}

export const isPayVia = (v: string | null | undefined): v is PayVia => PAY_VIA.some((p) => p === v)
