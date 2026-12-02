import { PAY_VIA_LABELS, type PayVia } from "@/lib/pay-via"
import { formatMoney, paymentTotal, isStoredShort, type PaymentOption } from "@/lib/shop-plan-detail"

/** 交易結果 of a checkout. Mock until the payment provider is in. */
export type PaymentResult = "success" | "fail" | "phone"

/**
 * Test cards decide the card outcome: last 4 digits 0002 = 付款失敗 (declined), 0003 = 手機號碼不符; any other card
 * goes through, and so do Apple Pay and LINE Pay. 儲值金 fails when the balance doesn't cover it; free plans always
 * succeed.
 */
export function resolvePayment(option: PaymentOption, via: PayVia | null, card4: string | null): PaymentResult {
  if (option.method === "stored") return isStoredShort(option) ? "fail" : "success"
  if (paymentTotal(option) === 0) return "success"
  if (via === "applepay" || via === "linepay") return "success"
  if (card4 === "0002") return "fail"
  if (card4 === "0003") return "phone"
  return "success"
}

/** 付款方式 and 付款金額 as the 交易結果 lists them. */
export function paymentLines(option: PaymentOption, via: PayVia | null, card4: string | null) {
  if (option.method === "stored") {
    const amount = option.lines.reduce((s, l) => s + l.amount, 0)
    return { method: "儲值金", amount: formatMoney(amount) }
  }
  const total = paymentTotal(option)
  if (total === 0) return { method: "免費", amount: `${formatMoney(0)} TWD` }
  if (via === "applepay" || via === "linepay")
    return { method: PAY_VIA_LABELS[via], amount: `${formatMoney(total)} TWD` }
  return { method: card4 ? `信用卡 (末四碼 ${card4})` : "信用卡", amount: `${formatMoney(total)} TWD` }
}

/** 失敗原因 per failed outcome. */
export function failReason(option: PaymentOption, result: PaymentResult) {
  if (result === "phone") return "結帳時輸入的手機號碼與信用卡持卡人手機號碼不相符"
  if (option.method === "stored") return "儲值金不足額"
  return "發卡銀行拒絕此筆交易"
}

/** Mock 訂單編號: FB + yyyymmdd + 4 digits. */
export function newOrderNumber(now = new Date()) {
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`
  return `FB${ymd}${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`
}
