"use client"

import { useSyncExternalStore } from "react"

import type { Teacher } from "@/lib/booking/types"
import { teachers } from "@/lib/member-teachers"

// Mock data for the 我的 page until the member API is in. `?empty=1` on /me shows it with nothing to remind,
// no upcoming bookings and no 權益.

/** 個人檔案 (編輯個人檔案). Names: 繁中 shows 姓氏+名字, 英文 名字 姓氏. */
export type MeProfile = {
  familyName: string
  givenName: string
  /** A photo URL (an upload's local preview until the API is in), or null for the placeholder. */
  avatar: string | null
  /** 國碼, e.g. +886. */
  phoneCode: string
  phone: string
  email: string
  gender: "male" | "female"
  /** yyyy-mm-dd */
  birthday: string
  /** cm / kg, "" when not given. */
  height: string
  weight: string
  emergencyName: string
  emergencyRelation: string
  emergencyPhoneCode: string
  emergencyPhone: string
}

export const MOCK_PROFILE: MeProfile = {
  familyName: "施",
  givenName: "怡君",
  avatar: null,
  phoneCode: "+886",
  phone: "0988999888",
  email: "yijun.shih@example.com",
  gender: "female",
  birthday: "1995-06-18",
  height: "",
  weight: "",
  emergencyName: "",
  emergencyRelation: "",
  emergencyPhoneCode: "+886",
  emergencyPhone: "",
}

export function displayName(p: Pick<MeProfile, "familyName" | "givenName">, locale: "zh" | "en" = "zh") {
  return locale === "zh" ? `${p.familyName}${p.givenName}` : `${p.givenName} ${p.familyName}`
}

// Mock 更新個人資料 API: kept for the session, so 我的 shows the saved name and photo.
let profile = MOCK_PROFILE
const profileListeners = new Set<() => void>()

export function saveProfile(next: MeProfile) {
  profile = next
  profileListeners.forEach((l) => l())
  return Promise.resolve(next)
}

export function useProfile() {
  return useSyncExternalStore(
    (l) => {
      profileListeners.add(l)
      return () => profileListeners.delete(l)
    },
    () => profile,
    () => MOCK_PROFILE
  )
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

/** 帳戶提醒 and 候補遞補 offers: 扣款未成功 → 線上預約暫停 → each 遞補 offer. */
export type MeReminder =
  | { kind: "waitlist-offer"; booking: MeBooking; /** epoch ms the offer lapses */ deadline: number }
  | { kind: "payment-failed"; dueDate: string; amount: number }
  | { kind: "booking-suspended"; until: string }

const teacher = (id: string) => teachers.filter((t) => t.id === id)

const WAITLIST_OFFERS: MeBooking[] = [
  {
    id: "w-1211",
    date: "2026-12-11",
    start: "18:30",
    end: "19:20",
    venue: "信義館",
    room: "A 教室",
    course: "墊上皮拉提斯核心穩定基礎課程初階",
    teachers: [...teacher("sophie"), ...teacher("lin")],
  },
  {
    id: "w-1213",
    date: "2026-12-13",
    start: "10:00",
    end: "11:00",
    venue: "市府館",
    room: "B 教室",
    course: "陰柔瑜珈",
    teachers: teacher("andy"),
  },
]
/** Mock: each offer lapses this long after the page first loads (the API sends the real deadline). */
const OFFER_WINDOW_MS = [12 * 60_000 + 44_000, 47 * 60_000 + 5_000]
let offerStart: number | null = null

const UPCOMING: MeBooking[] = [
  {
    id: "b-1212",
    date: "2026-12-12",
    start: "07:00",
    end: "08:00",
    venue: "市府館",
    room: "A 教室",
    course: "晨間流動瑜珈",
    teachers: teacher("sophie"),
  },
  {
    id: "b-1210",
    date: "2026-12-10",
    start: "19:00",
    end: "20:00",
    venue: "市府館",
    room: "A 教室",
    course: "核心肌群強化",
    teachers: teacher("andy"),
  },
  {
    id: "b-1214",
    date: "2026-12-14",
    start: "20:00",
    end: "20:50",
    venue: "信義館",
    room: "飛輪教室",
    course: "飛輪燃脂",
    teachers: [...teacher("chris"), ...teacher("chang")],
  },
  {
    id: "b-1216",
    date: "2026-12-16",
    start: "10:00",
    end: "11:00",
    venue: "大安館",
    room: "C 教室",
    course: "皮拉提斯核心",
    teachers: teacher("lin"),
  },
]

// ——— 遞補 decisions, per offer (kept for the session, so the page "refreshed" after 放棄／確定遞補 reflects them) ———

type WaitlistDecision = "declined" | "accepted"
type WaitlistDecisions = Readonly<Record<string, WaitlistDecision>>
let decisions: WaitlistDecisions = {}
const listeners = new Set<() => void>()

export function decideWaitlist(id: string, next: WaitlistDecision) {
  decisions = { ...decisions, [id]: next }
  listeners.forEach((l) => l())
}

const NONE: WaitlistDecisions = {}
export function useWaitlistDecisions() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => decisions,
    () => NONE
  )
}

export function mockReminders(d: WaitlistDecisions): MeReminder[] {
  offerStart ??= Date.now()
  const start = offerStart
  return [
    { kind: "payment-failed", dueDate: "2026-11-30", amount: 4000 },
    { kind: "booking-suspended", until: "2026-12-10 12:30" },
    ...WAITLIST_OFFERS.flatMap((booking, i) =>
      d[booking.id] ? [] : [{ kind: "waitlist-offer" as const, booking, deadline: start + OFFER_WINDOW_MS[i] }]
    ),
  ]
}

/** 即將到來的預約: the 3 nearest not-yet-started bookings, earliest first (accepted 遞補 join them). */
export function mockUpcoming(d: WaitlistDecisions): MeBooking[] {
  const all = [...UPCOMING, ...WAITLIST_OFFERS.filter((b) => d[b.id] === "accepted")]
  return all.sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`)).slice(0, 3)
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
