"use client"

import { useSyncExternalStore } from "react"

import type { Teacher } from "@/lib/booking/types"
import { teachers } from "@/lib/member-teachers"

// Mock data for the 我的 page until the member API is in. `?empty=1` on /me shows it with nothing to remind,
// no upcoming bookings and no 權益.

/** 繁中: 姓氏+名字; 英文: 名字 姓氏. */
export type MeProfile = { familyName: string; givenName: string; avatar: string | null }

export const MOCK_PROFILE: MeProfile = { familyName: "施", givenName: "怡君", avatar: null }

export function displayName(p: MeProfile, locale: "zh" | "en" = "zh") {
  return locale === "zh" ? `${p.familyName}${p.givenName}` : `${p.givenName} ${p.familyName}`
}

/** A booked class, with what the 預約 class card shows. */
export type MeBooking = {
  id: string
  /** yyyy-mm-dd */
  date: string
  /** hh:mm */
  start: string
  end: string
  venue: string
  room: string
  course: string
  /** One or two. */
  teachers: Teacher[]
}

/** {上課時間}｜{上課場館}｜{課程名稱}｜{授課老師}, for the 遞補 reminder. */
export const bookingLine = (b: MeBooking) =>
  `${b.date} ${b.start}｜${b.venue}｜${b.course}｜${b.teachers.map((t) => t.name).join("、")}`

/** 重要提醒, in display order: 遞補詢問 → 扣款未成功 → 線上預約暫停. */
export type MeReminder =
  | { kind: "waitlist-offer"; booking: MeBooking }
  | { kind: "payment-failed"; dueDate: string; amount: number }
  | { kind: "booking-suspended"; until: string }

const teacher = (id: string) => teachers.filter((t) => t.id === id)

const WAITLIST_OFFER: MeBooking = {
  id: "w-1206",
  date: "2026-12-06",
  start: "18:30",
  end: "19:30",
  venue: "忠孝店",
  room: "B 教室",
  course: "陰柔瑜珈",
  teachers: [{ id: "anxi", name: "安溪老師" }],
}

const UPCOMING: MeBooking[] = [
  {
    id: "b-1208",
    date: "2026-12-08",
    start: "07:00",
    end: "08:00",
    venue: "市府館",
    room: "A 教室",
    course: "晨間流動瑜珈",
    teachers: teacher("sophie"),
  },
  {
    id: "b-1205",
    date: "2026-12-05",
    start: "19:00",
    end: "20:00",
    venue: "市府館",
    room: "A 教室",
    course: "核心肌群強化",
    teachers: teacher("andy"),
  },
  {
    id: "b-1210",
    date: "2026-12-10",
    start: "20:00",
    end: "20:50",
    venue: "信義館",
    room: "飛輪教室",
    course: "飛輪燃脂",
    teachers: [...teacher("chris"), ...teacher("chang")],
  },
  {
    id: "b-1212",
    date: "2026-12-12",
    start: "10:00",
    end: "11:00",
    venue: "大安館",
    room: "C 教室",
    course: "皮拉提斯核心",
    teachers: teacher("lin"),
  },
]

// ——— 遞補 decision (kept for the session, so the page "refreshed" after 放棄／確定遞補 reflects it) ———

type WaitlistDecision = "declined" | "accepted" | null
let decision: WaitlistDecision = null
const listeners = new Set<() => void>()

export function decideWaitlist(next: Exclude<WaitlistDecision, null>) {
  decision = next
  listeners.forEach((l) => l())
}

export function useWaitlistDecision() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => decision,
    () => null
  )
}

export function mockReminders(d: WaitlistDecision): MeReminder[] {
  return [
    ...(d === null ? [{ kind: "waitlist-offer" as const, booking: WAITLIST_OFFER }] : []),
    { kind: "payment-failed", dueDate: "2026-11-14", amount: 1000 },
    { kind: "booking-suspended", until: "2026-12-01" },
  ]
}

/** 即將到來的預約: the 3 nearest not-yet-started bookings, earliest first (an accepted 遞補 joins them). */
export function mockUpcoming(d: WaitlistDecision): MeBooking[] {
  const all = d === "accepted" ? [...UPCOMING, WAITLIST_OFFER] : UPCOMING
  return [...all].sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`)).slice(0, 3)
}

/** 我的權益: what's left depends on the kind of 權益. */
export type MeBenefitBalance =
  | { kind: "membership"; daysLeft: number }
  | { kind: "classes"; n: number }
  | { kind: "pass"; n: number; unit: "次" | "小時" }
  | { kind: "rental"; n: number }

export type MeBenefit = {
  id: string
  /** The plan's 計費方式 tag, as on the 購買 cards. */
  tag: string
  name: string
  /** yyyy-mm-dd */
  validUntil: string
  balance: MeBenefitBalance
}

export const MOCK_BENEFITS: MeBenefit[] = [
  {
    id: "m2",
    tag: "定期制",
    name: "兩年期月份制會籍（含飛輪、瑜伽、皮拉提斯）",
    validUntil: "2026-12-31",
    balance: { kind: "membership", daysLeft: 27 },
  },
  {
    id: "m1",
    tag: "堂數制",
    name: "團課使用方案 12 個月・不限館別團體課程",
    validUntil: "2027-03-31",
    balance: { kind: "classes", n: 6 },
  },
  {
    id: "p1",
    tag: "計次制",
    name: "自主訓練通行證 10 次",
    validUntil: "2027-02-28",
    balance: { kind: "pass", n: 8, unit: "次" },
  },
  { id: "r1", tag: "票券", name: "教室場租票券", validUntil: "2027-06-30", balance: { kind: "rental", n: 2 } },
]
