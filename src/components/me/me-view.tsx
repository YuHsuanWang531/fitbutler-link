"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CalendarX2,
  ChevronRight,
  Ticket,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { TeacherLink } from "@/components/booking/class-card"
import { formatDayTitle, fromKey } from "@/lib/booking/dates"
import { setLoggedIn, useLoggedIn } from "@/lib/auth"
import { requestRefresh } from "@/lib/refresh"
import {
  MOCK_BENEFITS,
  MOCK_PROFILE,
  decideWaitlist,
  displayName,
  mockReminders,
  mockUpcoming,
  useWaitlistDecision,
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
 * 我的. Both states: 個人資料 (signed out: 點此登入 → 登入頁) and 其它. Signed in, in between: 重要提醒, 即將到來的預約
 * (with 我的行程表 on its right) and 我的權益 (with 我的訂單); 登出 at the bottom. 我的設定 is in the header.
 * Black and white only; the variety comes from the layout and the icon chips.
 */
export function MeView({ onToast }: { onToast(message: string): void }) {
  const loggedIn = useLoggedIn()
  const decision = useWaitlistDecision()
  // Mock: ?empty=1 shows the signed-in page with no reminders, no upcoming bookings and no 權益.
  const empty = useSearchParams().get("empty") === "1"
  const reminders = empty ? [] : mockReminders(decision)
  const alerts = reminders.filter((r): r is MeAlert => r.kind !== "waitlist-offer")
  const offers = reminders.flatMap((r) => (r.kind === "waitlist-offer" ? [r.booking] : []))
  const upcoming = empty ? [] : mockUpcoming(decision)

  return (
    <div className="flex flex-col gap-6 px-4 pt-4 pb-10 lg:px-6">
      <ProfileRow loggedIn={loggedIn} />
      {loggedIn && (
        <>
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
function ProfileRow({ loggedIn }: { loggedIn: boolean }) {
  return (
    <Link
      href={loggedIn ? "/me/profile" : `/login?next=${encodeURIComponent("/me")}`}
      className="group flex items-center gap-4"
    >
      <Avatar src={loggedIn ? MOCK_PROFILE.avatar : null} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h1 className="truncate text-xl leading-7 font-medium">
          {loggedIn ? displayName(MOCK_PROFILE) : "登入／註冊"}
        </h1>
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
        <p className="truncate text-sm leading-5 text-muted-foreground">{children}</p>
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

const ALERT_ORDER: MeAlert["kind"][] = ["booking-suspended", "payment-failed"]

/** The account alerts, untitled at the top: 線上預約暫停 first, then 扣款未成功. */
function Alerts({ items }: { items: MeAlert[] }) {
  return (
    <ul aria-label="帳戶提醒" className="flex flex-col gap-2">
      {[...items]
        .sort((a, b) => ALERT_ORDER.indexOf(a.kind) - ALERT_ORDER.indexOf(b.kind))
        .map((item) =>
          item.kind === "booking-suspended" ? (
            <AlertBanner
              key={item.kind}
              icon={<CalendarX2 className="size-[18px]" strokeWidth={1.5} />}
              title="線上預約暫停中"
            >
              逾時取消或未出席已達上限，{item.until} 恢復
            </AlertBanner>
          ) : (
            <AlertBanner
              key={item.kind}
              // eslint-disable-next-line @next/next/no-img-element -- a fixed 18px icon (credit card with an ✕)
              icon={<img src="/images/me/payment-failed.svg" alt="" width={18} height={18} className="size-[18px]" />}
              title="扣款未成功"
              href="/me/orders"
              cta="立即繳費"
            >
              {item.dueDate} 的 ${item.amount.toLocaleString("en-US")} 未能扣款
            </AlertBanner>
          )
        )}
    </ul>
  )
}

/**
 * The day (as the 預約 page titles it) over a card laid out like the 預約 class card: time | divider | info, with
 * `actions` optional (放棄／確定遞補) under the info.
 */
function BookingCard({ b, actions }: { b: MeBooking; actions?: React.ReactNode }) {
  return (
    <li className="flex flex-col">
      <p className="flex h-11 items-center text-lg leading-7 font-medium">{formatDayTitle(fromKey(b.date))}</p>
      <div className="flex items-start gap-4 rounded-[10px] border border-neutral-200 bg-white px-4 py-3">
        <div className="flex shrink-0 flex-col items-center">
          <span className="text-lg leading-7 font-medium">{b.start}</span>
          <span aria-label="至" className="h-3 w-px bg-muted-foreground" />
          <span className="text-sm leading-5 text-muted-foreground">{b.end}</span>
        </div>
        <span aria-hidden className="w-px shrink-0 self-stretch bg-neutral-200" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
          <div className="flex flex-col items-start gap-0.5 self-stretch">
            <p className="flex h-6 items-center truncate text-sm leading-5 text-muted-foreground">
              {b.venue}｜{b.room}
            </p>
            <div className="flex max-w-full min-w-0 flex-col gap-1 self-stretch">
              <p className="truncate text-lg leading-7 font-medium">{b.course}</p>
              <div className="flex min-w-0 items-center gap-1.5 text-sm leading-5">
                {b.teachers.map((t) => (
                  <TeacherLink key={t.id} teacher={t} />
                ))}
              </div>
            </div>
          </div>
          {actions && <div className="flex gap-2 self-stretch">{actions}</div>}
        </div>
      </div>
    </li>
  )
}

/** 候補遞補: the 遞補 offer, as a booking card with 放棄／確定遞補. */
function Reminders({ items, onToast }: { items: MeBooking[]; onToast(message: string): void }) {
  // 放棄／確定遞補: confirm with a toast, then reload the page's data.
  const decide = (choice: "declined" | "accepted") => {
    decideWaitlist(choice)
    onToast(choice === "accepted" ? "已成功遞補" : "已放棄候補")
    requestRefresh()
  }
  return (
    <section aria-labelledby="me-reminders" className="flex flex-col">
      <SectionTitle id="me-reminders" title="候補遞補" />
      <ul className="flex flex-col">
        {items.map((b) => (
          <BookingCard
            key={b.id}
            b={b}
            actions={
              <>
                <button type="button" className={cn(BUTTON, OUTLINE)} onClick={() => decide("declined")}>
                  放棄
                </button>
                <button type="button" className={cn(BUTTON, FILLED)} onClick={() => decide("accepted")}>
                  確定遞補
                </button>
              </>
            }
          />
        ))}
      </ul>
    </section>
  )
}

function Upcoming({ items }: { items: MeBooking[] }) {
  return (
    <section aria-labelledby="me-upcoming" className="flex flex-col">
      <SectionTitle id="me-upcoming" title="即將到來的預約" link={{ href: "/me/schedule", label: "行程表" }} />
      <ul className="flex flex-col">
        {items.map((b) => (
          <BookingCard key={b.id} b={b} />
        ))}
      </ul>
    </section>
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
  return (
    <section aria-labelledby="me-benefits" className="flex flex-col gap-4">
      <SectionTitle id="me-benefits" title="我的權益" link={{ href: "/me/orders", label: "全部訂單" }} />
      {items.length > 0 ? (
        // Cards in a row that scrolls sideways, bleeding to the screen edges.
        <ul className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:-mx-6 lg:scroll-px-6 lg:px-6 [&::-webkit-scrollbar]:hidden">
          {items.map((m) => (
            <li
              key={m.id}
              className="flex w-80 shrink-0 snap-start flex-col gap-3 rounded-[10px] border border-neutral-200 p-4"
            >
              <div className="flex flex-col items-start gap-1">
                <span className="rounded-[4px] bg-accent/60 px-1.5 py-0.5 text-sm leading-5 text-muted-foreground">
                  {m.tag}
                </span>
                <p className="line-clamp-2 text-lg leading-7 font-medium">{m.name}</p>
              </div>
              <div className="mt-auto flex flex-col">
                <Balance b={m.balance} />
                <p className="truncate text-sm leading-5 text-muted-foreground">有效期限至 {m.validUntil}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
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
      )}
    </section>
  )
}

const otherRow = "flex h-9 items-center gap-0.5 px-4 py-2 text-sm leading-5"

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
          <span className="text-muted-foreground">{APP_VERSION}</span>
        </div>
      </div>
    </section>
  )
}
