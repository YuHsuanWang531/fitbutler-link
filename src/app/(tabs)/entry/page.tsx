import type { Metadata } from "next"

import { EntryPassClient } from "./entry-pass-client"

export const metadata: Metadata = { title: "進出場條碼" }

/** 進出場條碼 as a page: what the md+ side nav's 進出場 opens (phones use the floating button's popover instead). */
export default function EntryPage() {
  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-6 px-4 py-10 text-center md:min-h-[calc(100dvh-var(--header-h)-24px)]">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl leading-7 font-medium">進出場條碼</h1>
        <p className="text-sm leading-5 text-muted-foreground">請將條碼對準場館入口的掃描器</p>
      </div>
      <EntryPassClient qrSize={280} />
    </div>
  )
}
