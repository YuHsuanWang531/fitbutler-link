"use client"

import { useSyncExternalStore } from "react"

// Mock 通知 until the API exists. 類型, 標題, 內容, 按鈕文案 and 按鈕到達頁 come from 管理後台 > 推播文案設定.

export type NotificationType = "課程" | "交易" | "權益"

export type MemberNotification = {
  id: string
  type: NotificationType
  /** 發送日期 (YYYY-MM-DD). */
  sentAt: string
  title: string
  body: string
  /** 按鈕文案 + 按鈕到達頁; none when the back office leaves them empty. */
  cta?: { label: string; href: string }
}

export const MOCK_NOTIFICATIONS: MemberNotification[] = [
  {
    id: "n-6",
    type: "課程",
    sentAt: "2026-12-11",
    title: "候補遞補成功，請確認是否參加",
    body: "您候補的「墊上皮拉提斯核心穩定基礎課程初階」（12/11 18:30）已有名額，請於倒數結束前回覆，逾時將自動放棄。",
    cta: { label: "前往確認", href: "/me" },
  },
  {
    id: "n-5",
    type: "交易",
    sentAt: "2026-12-10",
    title: "扣款未成功",
    body: "2026-11-30 的定期扣款 $4,000 未能完成，請更新付款方式或至訂單頁完成繳費，以免影響您的權益。",
    cta: { label: "立即繳費", href: "/me/orders" },
  },
  {
    id: "n-4",
    type: "課程",
    sentAt: "2026-12-09",
    title: "明天有課程，別忘了出席",
    body: "您預約的「晨間流動瑜珈」將於 12/12 07:00 在信義館 A 教室開始，如需取消請於開課前 4 小時完成。",
    cta: { label: "查看預約", href: "/me/schedule" },
  },
  {
    id: "n-3",
    type: "權益",
    sentAt: "2026-12-05",
    title: "您的課程堂數即將到期",
    body: "「團體課 10 堂」剩餘 3 堂，將於 2026-12-31 到期，到期後未使用的堂數將失效。",
    cta: { label: "查看權益", href: "/me" },
  },
  {
    id: "n-2",
    type: "權益",
    sentAt: "2026-11-28",
    title: "購買成功",
    body: "您已成功購買「月費會籍」，有效期限至 2026-12-27，祝您運動愉快！",
  },
  {
    id: "n-1",
    type: "課程",
    sentAt: "2026-11-20",
    title: "課程異動通知",
    body: "原定 11/22 的「核心肌群強化」因教練請假改由 Andy 老師代課，時間地點不變。",
  },
]

// Mock 已讀: n-1 and n-2 start read; the rest unread until tapped. Kept for the session.
let read = new Set(["n-1", "n-2"])
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function markRead(id: string) {
  if (read.has(id)) return
  read = new Set(read).add(id)
  emit()
}

export function markAllRead() {
  read = new Set(MOCK_NOTIFICATIONS.map((n) => n.id))
  emit()
}

const SERVER_READ = new Set(MOCK_NOTIFICATIONS.map((n) => n.id))

/** The ids already read. */
export function useReadNotifications() {
  return useSyncExternalStore(
    subscribe,
    () => read,
    () => SERVER_READ
  )
}

/** 未讀數 for the bell badge. */
export function useUnreadCount() {
  const ids = useReadNotifications()
  return MOCK_NOTIFICATIONS.filter((n) => !ids.has(n.id)).length
}
