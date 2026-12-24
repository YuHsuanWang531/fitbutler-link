"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { Toast } from "@/components/booking/toast"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { MemberMain } from "@/components/member/member-main"
import { MemberPageHeader } from "@/components/member/member-page-header"
import { PUSH_HINT, readPushStatus, turnPushOff, turnPushOn, type PushStatus } from "@/lib/push-notifications"

/** Quasar 管理群組 > 網站功能控制 > Line 功能 (mock: on; the real flag comes from the brand settings). */
const LINE_ENABLED = true

// Mock: the switches keep their state for the session (the real ones read and write the member's settings).
const settings = { lineLinked: false }

const ROW = "flex h-11 items-center gap-0.5 px-4 py-2 text-base leading-6"

/**
 * 設定 (Figma 2763:39700): 通知設定 (this device's push notifications: 不支援／需加入主畫面／已封鎖 can't be switched; 未開啟／已開啟
 * can), LINE with 連結／解除連結 (only when the brand has Line on), then 重設密碼 and 申請刪除帳號 (a popup:
 * 請聯繫場館辦理帳號刪除).
 */
export function SettingsPage() {
  const [push, setPush] = useState<PushStatus | null>(null)
  const [pushBusy, setPushBusy] = useState(false)
  const [lineLinked, setLineLinked] = useState(settings.lineLinked)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toast, setToast] = useState({ message: "", visible: false })
  const timer = useRef<number | undefined>(undefined)
  const showToast = (message: string) => {
    window.clearTimeout(timer.current)
    setToast({ message, visible: true })
    timer.current = window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2000)
  }

  // Re-check support, permission and subscription on entering and whenever the page comes back to the front, so a
  // change made in the browser or device settings shows up.
  useEffect(() => {
    const recheck = () => {
      readPushStatus().then(setPush)
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") recheck()
    }
    recheck()
    document.addEventListener("visibilitychange", onVisible)
    return () => document.removeEventListener("visibilitychange", onVisible)
  }, [])

  const togglePush = async (on: boolean) => {
    setPushBusy(true)
    const { status, failed } = on ? await turnPushOn() : await turnPushOff()
    setPush(status)
    setPushBusy(false)
    if (failed) showToast("通知設定失敗，請稍後再試")
    else if (status === "on" && on) showToast("已開啟通知")
    else if (status === "off" && !on) showToast("已關閉通知")
  }

  return (
    <>
      <MemberPageHeader title="設定" fallbackHref="/me" />
      <MemberMain className="pb-[env(safe-area-inset-bottom)] md:pb-0">
        <div className="flex flex-col gap-6 p-4 lg:px-6">
          <div className="flex flex-col gap-0.5 rounded-[10px] border border-neutral-200 px-4 py-3">
            <label htmlFor="settings-notifications" className="text-base leading-6">
              通知設定
            </label>
            <div className="flex items-start gap-4">
              <p id="settings-notifications-hint" className="min-h-5 flex-1 text-sm leading-5 text-muted-foreground">
                {push && PUSH_HINT[push]}
              </p>
              <Switch
                id="settings-notifications"
                aria-describedby="settings-notifications-hint"
                checked={push === "on"}
                // Not checked yet, or a state the member can't switch from here.
                disabled={push !== "on" && push !== "off"}
                busy={pushBusy}
                onCheckedChange={togglePush}
              />
            </div>
          </div>

          {LINE_ENABLED && (
            <div className="flex items-center gap-3 rounded-[10px] border border-neutral-200 px-4 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- the LINE app icon */}
              <img src="/images/me/line-app.png" alt="" width={40} height={40} className="size-10 shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="text-base leading-6">LINE</p>
                <p id="settings-line-hint" className="text-sm leading-5 text-muted-foreground">
                  {lineLinked ? "已綁定，可使用 LINE 登入並接收通知" : "綁定 LINE，即可登入並接收通知"}
                </p>
              </div>
              {/* Mock: links / unlinks right away (the real flow goes through LINE). */}
              <button
                type="button"
                aria-describedby="settings-line-hint"
                onClick={() => {
                  const on = !lineLinked
                  settings.lineLinked = on
                  setLineLinked(on)
                  showToast(on ? "已連結 LINE 帳號" : "已解除 LINE 帳號連結")
                }}
                className="flex h-9 shrink-0 items-center rounded-[10px] border border-neutral-200 bg-white px-4 text-sm hover:bg-neutral-100"
              >
                {lineLinked ? "解除連結" : "連結"}
              </button>
            </div>
          )}

          <ul className="flex flex-col divide-y divide-neutral-200 overflow-hidden rounded-[10px] border border-neutral-200">
            <li>
              <Link href="/me/settings/password" className={`${ROW} hover:bg-neutral-50`}>
                <span className="flex-1">重設密碼</span>
                <ChevronRight aria-hidden className="size-4" strokeWidth={1.5} />
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className={`${ROW} w-full text-left hover:bg-neutral-50`}
              >
                <span className="flex-1">申請刪除帳號</span>
                <ChevronRight aria-hidden className="size-4" strokeWidth={1.5} />
              </button>
            </li>
          </ul>
        </div>
      </MemberMain>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent showCloseButton={false} className="gap-0 p-0 sm:max-w-[400px]">
          <DialogHeader className="gap-2 px-4 pt-6 pb-4 text-center">
            <DialogTitle className="text-lg leading-7 font-medium">申請刪除帳號</DialogTitle>
            <DialogDescription className="text-sm leading-5 text-muted-foreground">
              請聯繫場館辦理帳號刪除
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="m-0 border-0 bg-transparent p-4 pt-0">
            <Button className="h-11 w-full rounded-[10px] text-sm" onClick={() => setDeleteOpen(false)}>
              知道了
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toast message={toast.message} visible={toast.visible} />
    </>
  )
}
