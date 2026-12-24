import type { Metadata } from "next"

import { SettingsPage } from "@/components/me/settings-page"

export const metadata: Metadata = { title: "設定" }

/** 設定, from the settings icon in 我的's header. */
export default function Page() {
  return <SettingsPage />
}
