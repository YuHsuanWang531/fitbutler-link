import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "重設密碼" }

/** 重設密碼 (from 我的設定; spec not in yet). */
export default function Page() {
  return <ComingSoonPage title="重設密碼" fallbackHref="/me/settings" />
}
