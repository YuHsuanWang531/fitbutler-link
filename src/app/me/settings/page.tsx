import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "我的設定" }

/** 我的設定 (from 我的; not designed yet). */
export default function Page() {
  return <ComingSoonPage title="我的設定" fallbackHref="/me" />
}
