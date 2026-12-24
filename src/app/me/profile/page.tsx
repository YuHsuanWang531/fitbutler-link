import type { Metadata } from "next"

import { ProfileForm } from "@/components/me/profile-form"

export const metadata: Metadata = { title: "編輯個人檔案" }

/** 編輯個人檔案, from 我的's 個人資料 row. */
export default function Page() {
  return <ProfileForm />
}
