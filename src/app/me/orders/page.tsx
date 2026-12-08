import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "我的訂單" }

/** 我的訂單 (from 我的, its 查看全部 and 扣款失敗; not designed yet). */
export default function Page() {
  return <ComingSoonPage title="我的訂單" fallbackHref="/me" />
}
