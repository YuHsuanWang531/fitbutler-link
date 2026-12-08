import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "聯繫客服" }

/** 聯繫客服 stand-in (opened from 我的 → 其它 in a new window); the real one is the brand's own 客服 link. */
export default function Page() {
  return <ComingSoonPage title="聯繫客服" fallbackHref="/" />
}
