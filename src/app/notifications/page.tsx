import type { Metadata } from "next"

import { NotificationsPage } from "@/components/notifications/notifications-page"

export const metadata: Metadata = { title: "通知" }

/** 通知, from the bell on 首頁 (mobile) and 通知 in the side nav (md+). */
export default function Page() {
  return <NotificationsPage />
}
