import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "隱私權政策" }

/** 隱私權政策 (opened from 我的 → 其它 in a new window; not designed yet). */
export default function Page() {
  return <ComingSoonPage title="隱私權政策" fallbackHref="/" />
}
