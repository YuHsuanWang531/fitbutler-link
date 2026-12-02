"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"

import { useCalendarScroll } from "@/hooks/use-calendar-scroll"
import { useHorizontalSwipe } from "@/hooks/use-horizontal-swipe"
import { bookingApi } from "@/lib/booking/api"
import { useRefreshTick } from "@/lib/refresh"
import { cn } from "@/lib/utils"
import {
  onOpenFiltersRequest,
  onSetVenueRequest,
  setActiveFilterCount,
  setBookingVenueState,
} from "@/lib/booking/filter-bridge"
import { classStatus, classStart, countActiveFilters, matchesFilters, type ClassAction } from "@/lib/booking/classes"
import {
  WEEKDAY_LABELS,
  addDays,
  addMonths,
  eachDay,
  formatMonthTitle,
  formatWeekTitle,
  fromKey,
  monthDays,
  monthWeeks,
  startOfMonth,
  startOfWeek,
  toKey,
} from "@/lib/booking/dates"
import { NO_FILTERS, type ClassFilters, type GymClass, type Teacher } from "@/lib/booking/types"
import { BookingToolbar, type BookingMode } from "@/components/booking/booking-toolbar"
import { CalendarGrid } from "@/components/booking/calendar-grid"
import { ConfirmBooking } from "@/components/booking/confirm-booking"
import { VenueRulesAgreement } from "@/components/booking/venue-rules"
import { Toast } from "@/components/booking/toast"
import { FilterPanel } from "@/components/booking/filter-panel"
import { TimelineDay } from "@/components/booking/timeline-day"

const subscribeNever = () => () => {}

/**
 * "Today" comes from the client clock, so the page renders after hydration.
 * `initialFilters` (a teacher page's 團課內容, a course page's 預約) starts the list filtered.
 */
export function BookingView({ initialFilters }: { initialFilters?: Partial<ClassFilters> }) {
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  )
  return hydrated ? <BookingScreen initialFilters={initialFilters} /> : <div className="min-h-dvh" />
}

/** `expanded`: show the day under the fully open month instead of the collapsed one. */
type PendingScroll = { type: "day"; key: string; expanded?: boolean } | { type: "top" }

function BookingScreen({ initialFilters }: { initialFilters?: Partial<ClassFilters> }) {
  const [today] = useState(() => new Date())
  const [now, setNow] = useState(today)
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  const todayKey = toKey(today)

  const [mode, setMode] = useState<BookingMode>("month")
  /** First day of the month (month view) or Sunday of the week (week view). */
  const [anchor, setAnchor] = useState(() => startOfMonth(today))
  const [selectedKey, setSelectedKey] = useState(todayKey)
  const [filters, setFilters] = useState<ClassFilters>(() => ({ ...NO_FILTERS, ...initialFilters }))
  const filtersRef = useRef(filters)
  useEffect(() => {
    filtersRef.current = filters
  })
  const [filterOpen, setFilterOpen] = useState(false)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [options, setOptions] = useState<{
    venues: string[]
    courses: { id: string; title: string }[]
    teachers: Teacher[]
  }>({
    venues: [],
    courses: [],
    teachers: [],
  })
  const [data, setData] = useState<{ key: string; classes: GymClass[] }>({ key: "", classes: [] })
  /** Where to scroll once the next range has rendered. Opens on today, under the fully open month. */
  const pendingScroll = useRef<PendingScroll | null>({ type: "day", key: todayKey, expanded: true })
  /** Opened already filtered: the first load lands on the first matching day from today instead. */
  const jumpToFirstMatch = useRef(countActiveFilters(filters) > 0 ? filters : null)

  const weeks = useMemo(
    () => (mode === "month" ? monthWeeks(anchor) : [eachDay(anchor, addDays(anchor, 6))]),
    [mode, anchor]
  )
  const days = useMemo(() => (mode === "month" ? monthDays(anchor) : weeks[0]), [mode, anchor, weeks])
  const dayKeys = useMemo(() => new Set(days.map(toKey)), [days])

  // Fetch the whole calendar span (incl. adjacent-month days) so their dots show too.
  const spanFrom = toKey(weeks[0][0])
  const spanTo = toKey(weeks[weeks.length - 1][6])
  const span = `${spanFrom}_${spanTo}`
  // A new range, a filter change or a pull-to-refresh reloads the classes (the timeline shows skeleton cards meanwhile).
  const refreshTick = useRefreshTick()
  const loadKey = `${span}|${JSON.stringify(filters)}|${refreshTick}`
  useEffect(() => {
    let alive = true
    bookingApi.fetchClasses(spanFrom, spanTo).then((classes) => {
      if (!alive) return
      const initial = jumpToFirstMatch.current
      if (initial) {
        jumpToFirstMatch.current = null
        const first = classes
          .filter((c) => c.date >= todayKey && dayKeys.has(c.date) && matchesFilters(c, initial))
          .map((c) => c.date)
          .sort()[0]
        if (first) {
          setSelectedKey(first)
          pendingScroll.current = { type: "day", key: first, expanded: true }
        }
      }
      setData({ key: loadKey, classes })
    })
    return () => {
      alive = false
    }
  }, [loadKey, spanFrom, spanTo, todayKey, dayKeys])
  useEffect(() => {
    bookingApi.fetchFilterOptions().then(setOptions)
  }, [])

  const loaded = data.key === loadKey
  const allClasses = useMemo(() => (loaded ? data.classes : []), [loaded, data.classes])
  const rangeClasses = useMemo(() => allClasses.filter((c) => dayKeys.has(c.date)), [allClasses, dayKeys])
  const byDay = useMemo(() => {
    const map = new Map<string, { all: number; visible: GymClass[] }>()
    for (const c of allClasses) {
      const entry = map.get(c.date) ?? { all: 0, visible: [] }
      entry.all += 1
      if (matchesFilters(c, filters)) entry.visible.push(c)
      map.set(c.date, entry)
    }
    return map
  }, [allClasses, filters])

  const activeFilterCount = countActiveFilters(filters)
  // The phone header's 篩選 button (see filter-bridge.ts) shows this count and opens the panel.
  // The 篩選 badge leaves out 場館, which has its own pill.
  const panelFilterCount = activeFilterCount - Number(filters.venues.length > 0)
  useEffect(() => setActiveFilterCount(panelFilterCount), [panelFilterCount])
  useEffect(() => () => setActiveFilterCount(0), [])
  const pickedVenue = filters.venues[0] ?? null
  useEffect(() => setBookingVenueState(options.venues, pickedVenue), [options.venues, pickedVenue])
  useEffect(() => () => setBookingVenueState([], null), [])
  useEffect(() => onOpenFiltersRequest(() => setFilterOpen(true)), [])
  const weekIndex = Math.max(
    0,
    weeks.findIndex((week) => week.some((d) => toKey(d) === selectedKey))
  )

  // Refs for the scroll-linked calendar (see useCalendarScroll).
  const root = useRef<HTMLDivElement>(null)
  const zone = useRef<HTMLDivElement>(null)
  const calendarViewport = useRef<HTMLDivElement>(null)
  const calendarRows = useRef<HTMLDivElement>(null)
  const spacer = useRef<HTMLDivElement>(null)
  /** Wraps the calendar rows; slides sideways while swiping between weeks. */
  const swipeTrack = useRef<HTMLDivElement>(null)
  const closeOverlay = useCallback(() => setOverlayOpen(false), [])

  const { collapsed, collapse, scrollToDay, scrollToDayExpanded, scrollToTop } = useCalendarScroll({
    root,
    zone,
    calendarViewport,
    calendarRows,
    spacer,
    collapsible: mode === "month",
    weekIndex,
    layoutKey: `${mode}|${span}|${loaded}|${JSON.stringify(filters)}`,
    onActiveDayChange: setSelectedKey,
    onUserScroll: closeOverlay,
  })

  const runScroll = useCallback(
    (scroll: PendingScroll) => {
      if (scroll.type === "top") scrollToTop()
      else if (scroll.expanded) scrollToDayExpanded(scroll.key)
      else scrollToDay(scroll.key, { smooth: false })
    },
    [scrollToDay, scrollToDayExpanded, scrollToTop]
  )

  // Runs after useCalendarScroll has measured the new content.
  useLayoutEffect(() => {
    const pending = pendingScroll.current
    if (!loaded || !pending) return
    pendingScroll.current = null
    runScroll(pending)
  }, [loaded, span, filters, runScroll])

  /**
   * Switch month/week or move to another range. Lands on `focusKey`, else today if it's in range, else the top.
   * `focusKey: null` forces the top (month fully open). `keepCollapsed` lands a month on `focusKey` with the
   * calendar still collapsed (a week swipe that crossed into another month).
   */
  const showRange = (nextMode: BookingMode, nextAnchor: Date, focusKey?: string | null, keepCollapsed = false) => {
    const nextDays = nextMode === "month" ? monthDays(nextAnchor) : eachDay(nextAnchor, addDays(nextAnchor, 6))
    const target = focusKey !== undefined ? focusKey : nextDays.some((d) => toKey(d) === todayKey) ? todayKey : null
    setSelectedKey(target ?? toKey(nextDays[0]))
    // A new month opens fully expanded (unless swiped into while collapsed), with the target day right under it.
    const scroll: PendingScroll = target
      ? { type: "day", key: target, expanded: nextMode === "month" && !keepCollapsed }
      : { type: "top" }
    setOverlayOpen(false)
    // Same range (e.g. 今天 while already in this month): nothing re-renders the timeline, so scroll right away.
    if (nextMode === mode && toKey(nextAnchor) === toKey(anchor)) return runScroll(scroll)
    pendingScroll.current = scroll
    setMode(nextMode)
    setAnchor(nextAnchor)
  }

  /**
   * Previous/next month or week, keeping the selected day's place: the same date next month (clamped to the
   * month's last day, so 10/31 → 11/30), or the same weekday next week.
   */
  const step = (direction: 1 | -1) => {
    const selected = fromKey(selectedKey)
    if (mode === "month") {
      const month = addMonths(anchor, direction)
      const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
      const day = new Date(month.getFullYear(), month.getMonth(), Math.min(selected.getDate(), lastDay))
      return showRange("month", month, toKey(day))
    }
    const day = addDays(selected, 7 * direction)
    showRange("week", startOfWeek(day), toKey(day))
  }

  /** 今天: today's month (fully open) or week, with today selected. */
  const goToToday = () =>
    mode === "month"
      ? showRange("month", startOfMonth(today), todayKey)
      : showRange("week", startOfWeek(today), todayKey)

  /** The 「看 N 月」/「看下一週」 button at the bottom: the next range from its first day (month at the top, fully open). */
  const showNextRange = () =>
    mode === "month"
      ? showRange("month", addMonths(anchor, 1), null)
      : showRange("week", addDays(anchor, 7), toKey(addDays(anchor, 7)))

  /**
   * Collapsed month: the visible row is one week, so a swipe moves the timeline a week. Lands on today if that
   * week has it, else the week's first day in this month; a week entirely in another month switches months,
   * keeping the calendar collapsed.
   */
  const swipeCollapsedWeek = (direction: 1 | -1) => {
    const selected = days.find((d) => toKey(d) === selectedKey) ?? days[0]
    const weekStart = addDays(startOfWeek(selected), 7 * direction)
    const week = eachDay(weekStart, addDays(weekStart, 6))
    const inMonth = week.filter((d) => dayKeys.has(toKey(d)))
    const today = week.find((d) => toKey(d) === todayKey)
    if (inMonth.length === 0) return showRange("month", startOfMonth(weekStart), toKey(today ?? weekStart), true)
    const target = toKey(today && dayKeys.has(todayKey) ? today : inMonth[0])
    setSelectedKey(target)
    scrollToDay(target, { smooth: true })
  }

  // Swipe the single calendar row (week view, or the collapsed month) left/right for the next/previous week.
  useHorizontalSwipe(swipeTrack, {
    enabled: mode === "week" || collapsed,
    onSwipe: (direction) => (mode === "week" ? step(direction) : swipeCollapsedWeek(direction)),
  })

  const selectDay = (day: Date) => {
    const key = toKey(day)
    setOverlayOpen(false)
    if (!dayKeys.has(key)) return showRange("month", startOfMonth(day), key)
    setSelectedKey(key)
    scrollToDay(key, { smooth: true })
  }

  const changeMode = (next: BookingMode) => {
    if (next === mode) return
    const selected = days.find((d) => toKey(d) === selectedKey) ?? days[0]
    if (next === "week") return showRange("week", startOfWeek(selected), toKey(selected))
    showRange("month", startOfMonth(selected), toKey(selected))
  }

  /**
   * With filters on, jump to the day of the first matching class: from today on when today is in range,
   * else from the start of the range (falling back to the earliest match if nothing is left after today).
   * With no filters (or no match), stay on the selected day.
   */
  const applyFilters = (next: ClassFilters) => {
    let target = selectedKey
    if (countActiveFilters(next) > 0) {
      const matchDays = rangeClasses
        .filter((c) => matchesFilters(c, next))
        .map((c) => c.date)
        .sort()
      const from = dayKeys.has(todayKey) ? todayKey : ""
      target = matchDays.find((key) => key >= from) ?? matchDays[0] ?? selectedKey
    }
    setSelectedKey(target)
    pendingScroll.current = { type: "day", key: target }
    setFilters(next)
    setFilterOpen(false)
  }
  // The header's 場館 pill: single choice, applied like any other filter change.
  const applyFiltersRef = useRef(applyFilters)
  useEffect(() => {
    applyFiltersRef.current = applyFilters
  })
  useEffect(
    () =>
      onSetVenueRequest((venue) => applyFiltersRef.current({ ...filtersRef.current, venues: venue ? [venue] : [] })),
    []
  )

  // 預約 and 候補 first ask to agree to the 場館使用規範 (every time for now, nothing is remembered). After
  // 同意並繼續 comes 確認預約／確認候補, and only its confirm button books or joins the waitlist.
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmClass, setConfirmClass] = useState<GymClass | null>(null)
  const [confirmKind, setConfirmKind] = useState<"book" | "waitlist">("book")
  const [rulesFor, setRulesFor] = useState<{ gymClass: GymClass; action: "book" | "waitlist" } | null>(null)
  const [rulesOpen, setRulesOpen] = useState(false)
  const onCardAction = (gymClass: GymClass, action: ClassAction) => {
    if (action !== "book" && action !== "waitlist") return runAction(gymClass, action)
    setRulesFor({ gymClass, action })
    setRulesOpen(true)
  }
  const afterRules = () => {
    setRulesOpen(false)
    if (!rulesFor) return
    setConfirmClass(rulesFor.gymClass)
    setConfirmKind(rulesFor.action)
    setConfirmOpen(true)
  }
  const confirmBooking = async () => {
    setConfirmOpen(false)
    if (!confirmClass) return
    await runAction(confirmClass, confirmKind)
    showToast(confirmKind === "waitlist" ? "候補成功" : "預約成功")
  }

  // Toast: the message stays set while it fades out; a new one restarts the 2-second timer.
  const [toast, setToast] = useState({ message: "", visible: false })
  const toastTimer = useRef<number | undefined>(undefined)
  const showToast = (message: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ message, visible: true })
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2000)
  }
  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const runAction = async (gymClass: GymClass, action: ClassAction) => {
    const call = {
      book: bookingApi.book,
      booked: bookingApi.cancelBooking,
      waitlist: bookingApi.joinWaitlist,
      waitlisted: bookingApi.leaveWaitlist,
    }[action]
    setPendingId(gymClass.id)
    try {
      const updated = await call(gymClass.id)
      setData((d) => ({ ...d, classes: d.classes.map((c) => (c.id === updated.id ? updated : c)) }))
    } finally {
      setPendingId(null)
    }
  }

  const title = mode === "month" ? formatMonthTitle(anchor) : formatWeekTitle(anchor)
  const nextLabel = mode === "month" ? `看 ${addMonths(anchor, 1).getMonth() + 1} 月` : "看下一週"
  const gridProps = {
    month: mode === "month" ? anchor : null,
    todayKey,
    selectedKey,
    onSelect: selectDay,
  }

  return (
    // --booking-top: where the sticky zone sits — under the header (61px on phones, 72px from md up).
    // overflow-anchor: none — the zone/spacer swap keeps layout stable; browser scroll anchoring would fight it.
    <div
      ref={root}
      className="relative [overflow-anchor:none] [--booking-top:calc(61px+env(safe-area-inset-top))] md:[--booking-top:72px]"
    >
      {/* While the month is open over the timeline, the zone (and its dimmed backdrop) sits above the tab bar (z-20),
          so the bar is dimmed too and a tap on it just folds the month. */}
      <div
        ref={zone}
        className={cn(
          "sticky top-(--booking-top) border-b border-neutral-200 bg-white",
          overlayOpen ? "z-[35]" : "z-20"
        )}
      >
        <BookingToolbar
          mode={mode}
          title={title}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onModeChange={changeMode}
          onToday={goToToday}
        />
        <div className="grid h-7 grid-cols-7 px-2 text-center text-xs leading-7 text-muted-foreground">
          {WEEKDAY_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="relative">
          <div ref={calendarViewport} className="overflow-hidden">
            <div ref={swipeTrack}>
              <CalendarGrid ref={calendarRows} weeks={weeks} {...gridProps} />
            </div>
          </div>
          {/* Collapsed: the whole month opens over the timeline without moving it. */}
          {overlayOpen && (
            <div className="absolute inset-x-0 top-0 z-20 bg-white shadow-[0_8px_16px_-8px_rgb(0_0_0/0.2)]">
              <CalendarGrid weeks={weeks} {...gridProps} />
              <CollapseHandle
                label="收合月曆"
                onClick={closeOverlay}
                onSwipe={(dir) => dir === "up" && closeOverlay()}
              />
            </div>
          )}
        </div>

        {/* Week view has no handle row, so give its dots some room above the zone's bottom border. */}
        {mode === "week" && <div aria-hidden className="h-3" />}
        {/* Always under the month (Figma). Open: tap or swipe up folds it to a week. Collapsed: tap
            or swipe down opens the whole month over the timeline. */}
        {mode === "month" &&
          (collapsed ? (
            <CollapseHandle
              label="展開月曆"
              onClick={() => setOverlayOpen((open) => !open)}
              onSwipe={(dir) => setOverlayOpen(dir === "down")}
            />
          ) : (
            <CollapseHandle label="收合月曆" onClick={collapse} onSwipe={(dir) => dir === "up" && collapse()} />
          ))}

        {overlayOpen && (
          <button
            type="button"
            aria-label="收合月曆"
            onClick={closeOverlay}
            className="absolute inset-x-0 top-full h-dvh cursor-default bg-black/40"
          />
        )}
      </div>

      {/* Gives back the height the calendar loses while collapsing, so the timeline doesn't jump. */}
      <div ref={spacer} aria-hidden />

      <div className="px-4 lg:px-6">
        {days.map((day) => {
          const key = toKey(day)
          const entry = byDay.get(key)
          // Today lands on the first class that hasn't started yet (on-going ones stay above it), or the last
          // class once they all have.
          const anchorId =
            key === todayKey
              ? (entry?.visible.find((c) => classStart(c) >= now) ?? entry?.visible.at(-1))?.id
              : undefined
          return (
            <TimelineDay
              key={key}
              day={day}
              classes={(entry?.visible ?? []).map((gymClass) => ({ gymClass, status: classStatus(gymClass, now) }))}
              emptyText={entry?.all && activeFilterCount ? "沒有符合篩選的課程" : "沒有排課"}
              pendingId={pendingId}
              anchorId={anchorId}
              loading={!loaded}
              onAction={onCardAction}
            />
          )
        })}
      </div>

      {/* 24px above and below the button: the last day already ends with 20px (card pb-3 + list pb-2), so pt-1 tops it up. */}
      <div className="flex justify-center pt-1 pb-6">
        <button
          type="button"
          onClick={showNextRange}
          className="h-10 rounded-[10px] border border-neutral-300 px-5 text-sm font-medium hover:bg-neutral-100"
        >
          {nextLabel}
        </button>
      </div>

      <FilterPanel
        open={filterOpen}
        onOpenChange={setFilterOpen}
        applied={filters}
        courses={options.courses}
        teachers={options.teachers}
        rangeClasses={rangeClasses}
        onApply={applyFilters}
      />
      <VenueRulesAgreement open={rulesOpen} onOpenChange={setRulesOpen} onAgree={afterRules} />
      <ConfirmBooking
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        gymClass={confirmClass}
        kind={confirmKind}
        onConfirm={confirmBooking}
      />
      <Toast message={toast.message} visible={toast.visible} />
    </div>
  )
}

/** Vertical drag (px) on a handle that counts as a swipe instead of a tap. */
const HANDLE_SWIPE_DISTANCE = 16

type CollapseHandleProps = {
  label: string
  onClick(): void
  /** A drag down/up that started on the handle. */
  onSwipe(direction: "down" | "up"): void
}

function CollapseHandle({ label, onClick, onSwipe }: CollapseHandleProps) {
  const drag = useRef<{ id: number; y: number } | null>(null)
  const swallowClick = useRef(false)
  return (
    // Full-width 32px row: the bar is small, the tap target isn't. Tap toggles; swiping down opens, up closes.
    // touch-action: none — a drag here is ours, not the page's scroll.
    <button
      type="button"
      aria-label={label}
      className="group flex h-8 w-full touch-none items-center justify-center"
      onPointerDown={(e) => {
        drag.current = { id: e.pointerId, y: e.clientY }
        swallowClick.current = false
        try {
          e.currentTarget.setPointerCapture(e.pointerId) // keep the release on the handle if the finger leaves it
        } catch {
          // Pointer already gone; the tap/swipe still resolves from pointerup.
        }
      }}
      onPointerUp={(e) => {
        const start = drag.current
        drag.current = null
        if (!start || start.id !== e.pointerId) return
        const dy = e.clientY - start.y
        if (Math.abs(dy) < HANDLE_SWIPE_DISTANCE) return
        swallowClick.current = true
        onSwipe(dy > 0 ? "down" : "up")
      }}
      onPointerCancel={() => (drag.current = null)}
      onClick={() => {
        if (swallowClick.current) swallowClick.current = false
        else onClick()
      }}
    >
      <span className="h-1 w-9 rounded-full bg-neutral-300 group-hover:bg-neutral-400" />
    </button>
  )
}
