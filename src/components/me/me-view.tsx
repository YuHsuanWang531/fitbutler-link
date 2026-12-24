"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { CalendarX2, ChevronRight, MapPin, Ticket, UserRound, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { TeacherLink } from "@/components/booking/class-card"
import { CarouselDots } from "@/components/member/carousel-dots"
import { useSnapCarousel } from "@/hooks/use-snap-carousel"
import { formatDayTitle, fromKey } from "@/lib/booking/dates"
import { setLoggedIn, useLoggedIn } from "@/lib/auth"
import { MOCK_MEMBER } from "@/lib/mock-member"
import { requestRefresh } from "@/lib/refresh"
import {
  MOCK_BENEFITS,
  decideWaitlist,
  displayName,
  mockReminders,
  mockUpcoming,
  useProfile,
  useWaitlistDecisions,
  type MeBenefit,
  type MeBooking,
  type MeReminder,
} from "@/lib/mock-me"

type MeAlert = Exclude<MeReminder, { kind: "waitlist-offer" }>

/** Shown under 其它 → 使用版本 (mock; the real one comes from the build). */
const APP_VERSION = "1.4.2"
/** The brand's 隱私權政策 and 客服 links (mock: placeholder pages; the real ones come from the brand settings). */
const PRIVACY_URL = "/privacy"
const SUPPORT_URL = "/support"

/** An icon in a round chip, the page's repeated motif. */
function IconChip({
  icon: Icon,
  className,
  size = "md",
}: {
  icon: LucideIcon
  className?: string
  size?: "sm" | "md"
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full",
        size === "md" ? "size-11" : "size-9",
        className ?? "bg-neutral-100 text-black"
      )}
    >
      <Icon className={size === "md" ? "size-[22px]" : "size-5"} strokeWidth={1.5} />
    </span>
  )
}

/**
 * 我的 (Figma 2438:76082). Both states: 個人資料 (signed out: 登入／註冊 → 登入頁) and 其他. Signed in, in between: the
 * account alerts, 候補遞補確認, 即將到來的預約 and 我的權益 (each a sideways row of cards with dots); 登出 at the
 * bottom. 我的設定 is in the header.
 */
export function MeView({ onToast }: { onToast(message: string): void }) {
  const loggedIn = useLoggedIn()
  const decision = useWaitlistDecisions()
  // Mock: ?empty=1 shows the signed-in page with no reminders, no upcoming bookings and no 權益.
  const empty = useSearchParams().get("empty") === "1"
  const reminders = empty ? [] : mockReminders(decision)
  const alerts = reminders.filter((r): r is MeAlert => r.kind !== "waitlist-offer")
  const offers = reminders.flatMap((r) => (r.kind === "waitlist-offer" ? [r] : []))
  const upcoming = empty ? [] : mockUpcoming(decision)

  return (
    <div className="flex flex-col gap-6 px-4 pt-4 pb-10 lg:px-6">
      <ProfileRow loggedIn={loggedIn} />
      {loggedIn && (
        <>
          <HomeVenue />
          {alerts.length > 0 && <Alerts items={alerts} />}
          {offers.length > 0 && <Reminders items={offers} onToast={onToast} />}
          {upcoming.length > 0 && <Upcoming items={upcoming} />}
          <Benefits items={empty ? [] : MOCK_BENEFITS} />
        </>
      )}
      <Others />
      {loggedIn && (
        // 登出 stays on this page, which then shows the signed-out view.
        <button
          type="button"
          onClick={() => setLoggedIn(false)}
          className="flex h-9 items-center justify-center rounded-[10px] border border-neutral-200 px-4 text-sm hover:bg-neutral-100"
        >
          登出
        </button>
      )}
    </div>
  )
}

function Avatar({ src }: { src: string | null }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- member uploads, any host
    <img src={src} alt="" className="size-[50px] shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
      <UserRound className="size-6" strokeWidth={1.5} />
    </span>
  )
}

/** 個人資料: no box — 50px avatar, name (20px) over 編輯個人檔案 ›. Signed out it opens the 登入頁. */
/** 常去場館: the member's home venue, shown only (it's also the 購買 list's default venue). */
function HomeVenue() {
  return (
    <div className="flex h-11 items-center gap-2 rounded-[10px] border border-neutral-200 px-4 text-sm">
      <MapPin aria-hidden className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
      <span className="shrink-0 text-muted-foreground">常去場館</span>
      <span className="min-w-0 flex-1 truncate text-right">{MOCK_MEMBER.homeVenue}</span>
    </div>
  )
}

function ProfileRow({ loggedIn }: { loggedIn: boolean }) {
  const profile = useProfile()
  return (
    <Link
      href={loggedIn ? "/me/profile" : `/login?next=${encodeURIComponent("/me")}`}
      className="group flex items-center gap-4"
    >
      <Avatar src={loggedIn ? profile.avatar : null} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h1 className="truncate text-xl leading-7 font-medium">{loggedIn ? displayName(profile) : "登入／註冊"}</h1>
        <p className="flex items-center text-sm leading-5 text-muted-foreground group-hover:text-neutral-800">
          {loggedIn ? "編輯個人檔案" : "登入後即可預約課程與查看權益"}
          <ChevronRight className="size-4 shrink-0" strokeWidth={1.5} />
        </p>
      </div>
    </Link>
  )
}

function SectionTitle({ id, title, link }: { id: string; title: string; link?: { href: string; label: string } }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 id={id} className="text-xl leading-7 font-medium">
        {title}
      </h2>
      {link && (
        <Link href={link.href} className="flex items-center text-sm leading-5 hover:underline">
          {link.label}
          <ChevronRight className="size-4" strokeWidth={1.5} />
        </Link>
      )}
    </div>
  )
}

const BUTTON = "flex h-9 flex-1 items-center justify-center rounded-[10px] px-4 text-sm"
const OUTLINE = "border border-neutral-200 bg-white text-black hover:bg-neutral-100"
const FILLED = "bg-black text-white hover:bg-neutral-800"

/** 線上預約暫停／扣款未成功: a red-50 banner, red-600 border, an 18px white icon on a red-600 disc; with href it links, cta › at the end. */
function AlertBanner({
  icon,
  title,
  children,
  href,
  cta,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  href?: string
  cta?: string
}) {
  const body = (
    <>
      <span aria-hidden className="flex shrink-0 rounded-full bg-red-600 p-2 text-white">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-base leading-6 font-medium">{title}</p>
        <p className="text-sm leading-5 text-muted-foreground">{children}</p>
      </div>
      {cta && (
        <span className="flex shrink-0 items-center text-sm leading-5">
          {cta}
          <ChevronRight className="size-4" strokeWidth={1.5} />
        </span>
      )}
    </>
  )
  const box = "flex items-center gap-2 rounded-[10px] border border-red-600 bg-red-50 p-3"
  return (
    <li>
      {href ? (
        <Link href={href} className={cn(box, "hover:bg-red-100")}>
          {body}
        </Link>
      ) : (
        <div className={box}>{body}</div>
      )}
    </li>
  )
}

/** The account alerts, untitled at the top: 扣款未成功 first, then 線上預約暫停. */
function Alerts({ items }: { items: MeAlert[] }) {
  return (
    <ul aria-label="帳戶提醒" className="flex flex-col gap-2">
      {items.map((item) =>
        item.kind === "booking-suspended" ? (
          <AlertBanner
            key={item.kind}
            icon={<CalendarX2 className="size-[18px]" strokeWidth={1.5} />}
            title="線上預約暫停中"
          >
            逾時取消或未出席次數已達上限，將於 {item.until} 恢復使用權
          </AlertBanner>
        ) : (
          <AlertBanner
            key={item.kind}
            // eslint-disable-next-line @next/next/no-img-element -- a fixed 18px icon (credit card with an ✕)
            icon={<img src="/images/me/payment-failed.svg" alt="" width={18} height={18} className="size-[18px]" />}
            title="扣款未成功"
            href="/me/orders"
          >
            {item.dueDate} 的 ${item.amount.toLocaleString("en-US")} 未能扣款
          </AlertBanner>
        )
      )}
    </ul>
  )
}

/** A titled row of 340px cards that scrolls sideways (bleeding to the screen edges), with dots under it. */
function CarouselSection({
  id,
  title,
  dotsLabel,
  children,
}: {
  id: string
  title: string
  dotsLabel: string
  children: React.ReactNode[]
}) {
  const { ref, index, scrollTo } = useSnapCarousel<HTMLUListElement>()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <SectionTitle id={id} title={title} />
      <ul
        ref={ref}
        className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:-mx-6 lg:scroll-px-6 lg:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      {children.length > 1 && (
        <CarouselDots
          count={children.length}
          active={index}
          onSelect={scrollTo}
          inactiveClassName="bg-[#bebebe]"
          label={dotsLabel}
        />
      )}
    </section>
  )
}

const CARD =
  "flex w-[340px] max-w-[calc(100vw-48px)] shrink-0 snap-start flex-col rounded-[10px] border border-neutral-200 bg-white p-4"

/** 課程名稱 (20px, one line), 日期 時間 and 場館｜教室 with 14px icons, then the teachers. */
function BookingInfo({ b }: { b: MeBooking }) {
  return (
    <>
      <p className="truncate text-xl leading-7 font-medium">{b.course}</p>
      <div className="flex flex-col gap-1 text-sm leading-5 text-muted-foreground">
        <p className="flex items-center gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- the design's 14px calendar icon */}
          <img src="/images/me/calendar.svg" alt="" width={14} height={14} className="size-3.5 shrink-0" />
          <span className="truncate">
            {formatDayTitle(fromKey(b.date))} {b.start}-{b.end}
          </span>
        </p>
        <p className="flex items-center gap-1">
          <MapPin aria-hidden className="size-3.5 shrink-0" strokeWidth={1.5} />
          <span className="truncate">
            {b.venue}｜{b.room}
          </span>
        </p>
      </div>
      <div className="flex min-w-0 items-center gap-2 text-sm leading-5">
        {b.teachers.map((t) => (
          <TeacherLink key={t.id} teacher={t} />
        ))}
      </div>
    </>
  )
}

const pad = (n: number) => String(n).padStart(2, "0")

/** 回覆倒數 mm:ss (hh:mm:ss past an hour), ticking each second; blank until mounted so the server render matches. */
function Countdown({ deadline }: { deadline: number }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const first = window.setTimeout(tick, 0)
    const timer = window.setInterval(tick, 1000)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [])
  if (now === null) return null
  const s = Math.max(0, Math.floor((deadline - now) / 1000))
  const h = Math.floor(s / 3600)
  const text =
    h > 0 ? `${h}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
  return (
    <span className="self-start rounded-full bg-destructive/10 px-1.5 py-0.5 text-sm leading-5 text-destructive tabular-nums">
      回覆倒數 {text}
    </span>
  )
}

type Offer = { booking: MeBooking; deadline: number }

/** 候補遞補確認: each offer as a card (回覆倒數, the class, 放棄／確定遞補). */
function Reminders({ items, onToast }: { items: Offer[]; onToast(message: string): void }) {
  // 放棄／確定遞補: confirm with a toast, then reload the page's data.
  const decide = (id: string, choice: "declined" | "accepted") => {
    decideWaitlist(id, choice)
    onToast(choice === "accepted" ? "已成功遞補" : "已放棄候補")
    requestRefresh()
  }
  return (
    <CarouselSection id="me-reminders" title="候補遞補確認" dotsLabel="切換至候補">
      {items.map(({ booking: b, deadline }) => (
        <li key={b.id} className={cn(CARD, "gap-4")}>
          <div className="flex min-w-0 flex-col gap-2">
            <Countdown deadline={deadline} />
            <BookingInfo b={b} />
          </div>
          <div className="flex gap-2">
            <button type="button" className={cn(BUTTON, OUTLINE)} onClick={() => decide(b.id, "declined")}>
              放棄
            </button>
            <button type="button" className={cn(BUTTON, FILLED)} onClick={() => decide(b.id, "accepted")}>
              確定遞補
            </button>
          </div>
        </li>
      ))}
    </CarouselSection>
  )
}

function Upcoming({ items }: { items: MeBooking[] }) {
  return (
    <CarouselSection id="me-upcoming" title="即將到來的預約" dotsLabel="切換至預約">
      {items.map((b) => (
        <li key={b.id} className={cn(CARD, "gap-2")}>
          <BookingInfo b={b} />
        </li>
      ))}
    </CarouselSection>
  )
}

/** 剩餘額度: label, big number, unit. */
function Balance({ b }: { b: MeBenefit["balance"] }) {
  const [label, n, unit] =
    b.kind === "membership"
      ? ["會籍效期剩", b.daysLeft, "天"]
      : b.kind === "classes"
        ? ["剩餘", b.n, "堂"]
        : b.kind === "pass"
          ? ["剩餘", b.n, b.unit]
          : ["可使用", b.n, "張"]
  return (
    <p className="flex items-center gap-1">
      <span className="text-sm leading-5 text-muted-foreground">{label}</span>
      <span className="text-xl leading-7 font-medium tabular-nums">{n}</span>
      <span className="text-sm leading-5 text-muted-foreground">{unit}</span>
    </p>
  )
}

function Benefits({ items }: { items: MeBenefit[] }) {
  if (items.length === 0)
    return (
      <section aria-labelledby="me-benefits" className="flex flex-col gap-4">
        <SectionTitle id="me-benefits" title="我的權益" />
        <div className="flex items-center gap-4 rounded-[10px] border border-dashed border-neutral-300 p-4">
          <IconChip icon={Ticket} />
          <p className="flex-1 text-sm leading-5 text-neutral-500">目前沒有可使用的權益</p>
          <Link
            href="/shop"
            className="flex h-9 items-center justify-center rounded-[10px] bg-black px-5 text-sm font-medium text-white hover:bg-neutral-800"
          >
            購買
          </Link>
        </div>
      </section>
    )
  return (
    <CarouselSection id="me-benefits" title="我的權益" dotsLabel="切換至權益">
      {items.map((m) => (
        <li key={m.id} className={cn(CARD, "gap-3")}>
          <p className="truncate text-xl leading-7 font-medium">{m.name}</p>
          <div className="flex flex-col">
            <Balance b={m.balance} />
            <p className="truncate text-sm leading-5 text-muted-foreground">有效期限至 {m.validUntil}</p>
          </div>
        </li>
      ))}
    </CarouselSection>
  )
}

const otherRow = "flex h-11 items-center gap-0.5 px-4 py-2 text-base leading-6"

/** 其他: one bordered list (隱私權政策 and 聯繫客服 open in a new window; 使用版本 shows the number). */
function Others() {
  return (
    <section aria-labelledby="me-others" className="flex flex-col gap-4">
      <SectionTitle id="me-others" title="其他" />
      <div className="flex flex-col divide-y divide-neutral-200 overflow-hidden rounded-[10px] border border-neutral-200">
        <a href={PRIVACY_URL} target="_blank" rel="noopener" className={cn(otherRow, "hover:bg-neutral-50")}>
          <span className="flex-1">隱私權政策</span>
          <ChevronRight className="size-4" strokeWidth={1.5} />
        </a>
        <a href={SUPPORT_URL} target="_blank" rel="noopener" className={cn(otherRow, "hover:bg-neutral-50")}>
          <span className="flex-1">聯繫客服</span>
          <ChevronRight className="size-4" strokeWidth={1.5} />
        </a>
        <div className={otherRow}>
          <span className="flex-1">使用版本</span>
          <span className="text-sm leading-5 text-muted-foreground">{APP_VERSION}</span>
        </div>
      </div>
    </section>
  )
}
