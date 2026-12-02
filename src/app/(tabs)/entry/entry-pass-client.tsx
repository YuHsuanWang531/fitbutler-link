"use client"

import dynamic from "next/dynamic"

// The token is random, so render it in the browser only (a server copy would never match); hold its size meanwhile.
export const EntryPassClient = dynamic(() => import("@/components/member/entry-pass-card").then((m) => m.EntryPass), {
  ssr: false,
  loading: () => <div aria-hidden className="h-[362px] w-[280px]" />,
})
