import type { Metadata } from "next"
import { Suspense } from "react"

import { MePage } from "@/components/me/me-page"
import { MeSkeleton } from "@/components/skeletons/skeletons"

export const metadata: Metadata = { title: "我的" }

export default function MemberMePage() {
  return (
    <Suspense fallback={<MeSkeleton />}>
      <MePage />
    </Suspense>
  )
}
