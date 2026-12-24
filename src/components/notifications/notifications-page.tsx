"use client"

import Link from "next/link"
import { BellRing } from "lucide-react"

import { cn } from "@/lib/utils"
import { MemberMain } from "@/components/member/member-main"
import { MemberPageHeader } from "@/components/member/member-page-header"
import {
  MOCK_NOTIFICATIONS,
  markAllRead,
  markRead,
  useReadNotifications,
  type MemberNotification,
} from "@/lib/mock-notifications"

/**
 * 通知: newest first. Each card: 未讀 dot, 類型 tag, 發送日期, the full 標題 and 內文, and the 按鈕 when the back office
 * set one. Tapping a card or its button marks it read; 全部已讀 in the header clears every dot.
 */
export function NotificationsPage() {
  const read = useReadNotifications()
  const hasUnread = MOCK_NOTIFICATIONS.some((n) => !read.has(n.id))

  return (
    <>
      <MemberPageHeader
        title="通知"
        fallbackHref="/"
        action={
          <button
            type="button"
            onClick={markAllRead}
            disabled={!hasUnread}
            className="text-sm leading-5 font-medium whitespace-nowrap disabled:text-neutral-400"
          >
            全部已讀
          </button>
        }
      />
      <MemberMain className="pb-[env(safe-area-inset-bottom)] md:pb-0">
        {MOCK_NOTIFICATIONS.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-20 text-center">
            <BellRing aria-hidden className="size-10 text-neutral-300" strokeWidth={1.5} />
            <p className="text-sm text-muted-foreground">目前沒有通知</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2 p-4 lg:px-6">
            {MOCK_NOTIFICATIONS.map((n) => (
              <NotificationCard key={n.id} item={n} unread={!read.has(n.id)} />
            ))}
          </ul>
        )}
      </MemberMain>
    </>
  )
}

function NotificationCard({ item, unread }: { item: MemberNotification; unread: boolean }) {
  return (
    <li
      className={cn(
        "relative flex flex-col gap-2 rounded-[10px] border border-neutral-200 p-4",
        unread ? "bg-white" : "bg-neutral-50"
      )}
    >
      <div className="flex items-center gap-2">
        {unread && <span aria-label="未讀" className="size-2 shrink-0 rounded-full bg-destructive" />}
        <span className="rounded-[4px] bg-neutral-100 px-1.5 py-0.5 text-xs leading-4 text-neutral-700">
          {item.type}
        </span>
        <time dateTime={item.sentAt} className="ml-auto text-xs leading-4 text-muted-foreground">
          {item.sentAt.replaceAll("-", "/")}
        </time>
      </div>
      {/* The title's button covers the whole card, so tapping anywhere marks it read. */}
      <h2 className="text-base leading-6 font-medium">
        <button
          type="button"
          onClick={() => markRead(item.id)}
          className="text-left after:absolute after:inset-0 after:rounded-[10px]"
        >
          {item.title}
        </button>
      </h2>
      <p className="text-sm leading-5 whitespace-pre-line text-muted-foreground">{item.body}</p>
      {item.cta && (
        <Link
          href={item.cta.href}
          onClick={() => markRead(item.id)}
          className="relative z-10 mt-1 flex h-9 items-center justify-center self-start rounded-[10px] border border-neutral-200 bg-white px-4 text-sm hover:bg-neutral-100"
        >
          {item.cta.label}
        </Link>
      )}
    </li>
  )
}
