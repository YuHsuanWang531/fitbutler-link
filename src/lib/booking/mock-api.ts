// Mock booking backend. Classes are generated from a seed per date, so a given day always has the
// same schedule; bookings live in memory until the page reloads.

import type { BookingApi } from "@/lib/booking/api"
import type { ClassAvailability, ClassCategory, GymClass, MyStatus } from "@/lib/booking/types"
import { eachDay, fromKey, toKey } from "@/lib/booking/dates"
import { teachers as TEACHERS } from "@/lib/member-teachers"
import { courses as COURSES } from "@/lib/booking/courses"
import { mockDelay } from "@/lib/mock-delay"

const CATEGORIES: ClassCategory[] = [
  "瑜伽",
  "皮拉提斯",
  "重訓",
  "TRX",
  "壺鈴",
  "拳擊有氧",
  "飛輪",
  "有氧舞蹈",
  "伸展放鬆",
  "核心訓練",
  "功能性訓練",
]

const ROOMS: Record<string, string[]> = {
  市府館: ["A 教室", "B 教室"],
  中山旗艦館: ["A 教室", "B 教室", "C 教室"],
  信義館: ["A 教室", "B 教室"],
  大安館: ["A 教室"],
  內湖館: ["A 教室", "B 教室"],
  板橋館: ["A 教室", "B 教室"],
  新竹館: ["A 教室"],
  台中旗艦館: ["A 教室", "B 教室", "C 教室"],
  台南館: ["A 教室"],
  高雄館: ["A 教室", "B 教室"],
  桃園館: ["A 教室"],
  南港館: ["A 教室", "B 教室"],
}
const VENUES = Object.keys(ROOMS)
const NOTES = [
  "請穿著方便活動的服裝，自備毛巾與水壺，課前 10 分鐘到教室暖身。",
  "課程強度較高，有舊傷或身體不適請在上課前先告訴老師。",
  "教室提供瑜伽墊，有自己的墊子也歡迎帶來。上課前 1 小時避免吃太飽。",
]
const SLOTS = ["07:00", "09:00", "10:30", "12:15", "18:30", "19:30", "20:40"]

/** Deterministic PRNG (mulberry32) so each date always produces the same classes. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(text: string) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h
}

function generateDay(date: string): GymClass[] {
  const rand = seeded(hash(date))
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)]
  // About one day in eight has no classes, so the timeline shows its empty state.
  if (rand() < 0.12) return []
  const count = 1 + Math.floor(rand() * 4)
  const slots = [...SLOTS]
    .sort(() => rand() - 0.5)
    .slice(0, count)
    .sort()

  return slots.map((start, i) => {
    const category = pick(CATEGORIES)
    const course = pick(COURSES.filter((c) => c.category === category))
    const venue = pick(VENUES)
    const capacity = pick([8, 10, 12, 15, 20])
    const roll = rand()
    // Mix of open, nearly full (≤3 left) and full classes.
    const bookedCount =
      roll < 0.2 ? capacity : roll < 0.45 ? capacity - 1 - Math.floor(rand() * 3) : Math.floor(rand() * (capacity - 4))
    const statusRoll = rand()
    const myStatus: MyStatus =
      statusRoll < 0.12 ? "booked" : statusRoll < 0.4 && bookedCount >= capacity ? "waitlisted" : "none"
    // A few classes per month are 停課, not open yet, or free to drop in.
    const availabilityRoll = rand()
    const availability: ClassAvailability =
      myStatus !== "none"
        ? "open"
        : availabilityRoll < 0.06
          ? "stopped"
          : availabilityRoll < 0.12
            ? "notOpen"
            : availabilityRoll < 0.18
              ? "free"
              : "open"
    const teacher = pick(TEACHERS)
    // About one class in four is co-taught.
    const second = rand() < 0.25 ? pick(TEACHERS.filter((t) => t.id !== teacher.id)) : null
    return {
      id: `${date}-${i}`,
      date,
      start,
      durationMin: course.durationMin,
      venue,
      room: pick(ROOMS[venue]),
      courseId: course.id,
      title: course.title,
      category,
      teachers: second ? [teacher, second] : [teacher],
      capacity,
      bookedCount,
      availability,
      waitlistEnabled: myStatus === "waitlisted" || rand() < 0.6,
      waitlistPosition: myStatus === "waitlisted" ? 1 + Math.floor(rand() * 5) : undefined,
      hasInfo: rand() < 0.7,
      teacherNote: rand() < 0.6 ? pick(NOTES) : undefined,
      myStatus,
    }
  })
}

const store = new Map<string, GymClass[]>()

function day(date: string) {
  let classes = store.get(date)
  if (!classes) {
    classes = generateDay(date)
    store.set(date, classes)
  }
  return classes
}

function update(classId: string, change: (c: GymClass) => GymClass) {
  const date = classId.slice(0, 10)
  const classes = day(date)
  const index = classes.findIndex((c) => c.id === classId)
  if (index < 0) return Promise.reject(new Error(`Unknown class ${classId}`))
  classes[index] = change(classes[index])
  return Promise.resolve({ ...classes[index] })
}

export const mockBookingApi: BookingApi = {
  // Reads wait MOCK_DELAY_MS like a network round trip, so the loading skeletons show.
  async fetchClasses(from, to) {
    await mockDelay()
    const classes = eachDay(fromKey(from), fromKey(to)).flatMap((d) => day(toKey(d)))
    return classes.map((c) => ({ ...c }))
  },
  async fetchClass(classId) {
    await mockDelay()
    const date = classId.slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
    const found = day(date).find((c) => c.id === classId)
    return found ? { ...found } : null
  },
  async fetchFilterOptions() {
    await mockDelay()
    return {
      venues: [...VENUES],
      courses: COURSES.map((c) => ({ id: c.id, title: c.title })),
      teachers: [...TEACHERS],
    }
  },
  book: (id) => update(id, (c) => ({ ...c, myStatus: "booked", bookedCount: c.bookedCount + 1 })),
  cancelBooking: (id) => update(id, (c) => ({ ...c, myStatus: "none", bookedCount: c.bookedCount - 1 })),
  joinWaitlist: (id) =>
    update(id, (c) => ({ ...c, myStatus: "waitlisted", waitlistPosition: 1 + (Math.abs(hash(id)) % 5) })),
  leaveWaitlist: (id) => update(id, (c) => ({ ...c, myStatus: "none", waitlistPosition: undefined })),
}
