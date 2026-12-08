import type { Metadata } from "next"

import { ComingSoonPage } from "@/components/member/coming-soon-page"

export const metadata: Metadata = { title: "編輯個人檔案" }

/** 編輯個人檔案 (from 我的; not designed yet). */
export default function Page() {
  return <ComingSoonPage title="編輯個人檔案" fallbackHref="/me" />
}
