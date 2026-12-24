"use client"

import { useUnreadCount } from "@/lib/mock-notifications"

/** 未讀數 over the bell: hidden at 0, 99+ past 99. */
export function NotificationBadge({ className }: { className?: string }) {
  const count = useUnreadCount()
  if (!count) return null
  return (
    <span
      aria-hidden
      className={
        "absolute -top-1.5 -right-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-xs leading-none font-medium text-white " +
        (className ?? "")
      }
    >
      {count > 99 ? "99+" : count}
    </span>
  )
}

/** "通知" or "通知，N 則未讀" for the bell's label. */
export function useNotificationLabel() {
  const count = useUnreadCount()
  return count ? `通知，${count > 99 ? "99+" : count} 則未讀` : "通知"
}
