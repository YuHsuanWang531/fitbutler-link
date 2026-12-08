"use client"

import { useRef, useState } from "react"

import { Toast } from "@/components/booking/toast"
import { MeView } from "@/components/me/me-view"
import { MockLoader } from "@/components/member/mock-loader"
import { MeSkeleton } from "@/components/skeletons/skeletons"

/** 我的 with its loader; the toast sits outside it so a message survives the reload that follows 遞補. */
export function MePage() {
  // The message stays set while it fades out; a new one restarts the 2-second timer.
  const [toast, setToast] = useState({ message: "", visible: false })
  const timer = useRef<number | undefined>(undefined)
  const showToast = (message: string) => {
    window.clearTimeout(timer.current)
    setToast({ message, visible: true })
    timer.current = window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2000)
  }
  return (
    <>
      <MockLoader skeleton={<MeSkeleton />}>
        <MeView onToast={showToast} />
      </MockLoader>
      <Toast message={toast.message} visible={toast.visible} />
    </>
  )
}
