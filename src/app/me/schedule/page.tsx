import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "我的行程表" }

/** 我的行程表 (from 我的 and its 下一堂課 card; not designed yet). */
export default function Page() {
  return <ComingSoonPage title="我的行程表" fallbackHref="/me" />
}
