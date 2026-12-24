"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BellRing, Settings, SlidersHorizontal } from "lucide-react"

import { cn } from "@/lib/utils"
import { useLoggedIn } from "@/lib/auth"
import { BrandLogoButton } from "@/components/member/brand-logo-button"
import { NotificationBadge, useNotificationLabel } from "@/components/member/notification-badge"
import { VenueRules } from "@/components/booking/venue-rules"
import { ShopSort, ShopVenuePicker } from "@/components/shop/shop-filter"
import { VenuePill } from "@/components/member/venue-pill"
import {
  requestOpenFilters,
  requestSetVenue,
  useActiveFilterCount,
  useBookingVenueState,
} from "@/lib/booking/filter-bridge"

/**
 * Tabs header. Mobile: brand logo + 通知, except on 預約 / 購買 / 我的 where it's the page title + actions
 * (預約: 場館 pill by the title, then 篩選 + 場館使用規範; 購買: 場館 pill by the title, then 排序; 我的: 設定).
 * md+: the brand logo centered above the content card, except on those two where the title row stays (aligned to the card).
 */
export function MemberHeader({ className }: { className?: string }) {
  const pathname = usePathname()
  const isBooking = pathname === "/booking"
  const isShop = pathname === "/shop"
  const isMe = pathname === "/me"
  const hasTitleRow = isBooking || isShop || isMe
  const filterCount = useActiveFilterCount()
  const loggedIn = useLoggedIn()
  return (
    <header
      // md+: the logo row makes this header 80px tall (72px with the 預約／購買 title row); the card outline pins under it.
      data-tall-header={hasTitleRow ? undefined : ""}
      className={cn(
        "sticky top-0 z-30 border-b border-[#e4e4e4] bg-white pt-[env(safe-area-inset-top)] md:border-0 md:pt-6 md:pb-4",
        className
      )}
    >
      <div
        className={cn(
          "flex h-15 items-center justify-between md:h-auto md:justify-center",
          hasTitleRow ? "px-4 md:px-0" : "px-6"
        )}
      >
        {hasTitleRow ? (
          // md+: the title row lines up with the content card below it (same width and offset as MemberMain).
          <div className="flex w-full items-center justify-between md:mx-auto md:w-[500px] md:px-7 lg:mr-auto lg:ml-[max(174px,calc((100%-740px)/2))] lg:w-[740px]">
            <div className="flex min-w-0 items-center gap-2">
              {/* Nudged 1px down so the CJK glyphs centre on the 場館 pill (they sit high in their 32px line). */}
              <h1 className="shrink-0 translate-y-px text-2xl leading-8 font-medium">
                {isShop ? "購買" : isMe ? "我的" : "預約"}
              </h1>
              {isShop ? <ShopVenuePicker /> : isBooking && <BookingVenuePicker />}
            </div>
            <div className="flex items-center gap-5 text-neutral-950 md:gap-6">
              {isMe ? (
                // 我的設定 is for members only.
                loggedIn && (
                  <Link href="/me/settings" aria-label="我的設定">
                    <Settings className="size-6 md:size-7" strokeWidth={1.5} />
                  </Link>
                )
              ) : isShop ? (
                <ShopSort />
              ) : (
                <>
                  <button
                    type="button"
                    onClick={requestOpenFilters}
                    aria-label={filterCount ? `篩選，已套用 ${filterCount} 個條件` : "篩選"}
                    className="relative"
                  >
                    <SlidersHorizontal className="size-6 md:size-7" strokeWidth={1.5} />
                    {filterCount > 0 && (
                      <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-black text-xs leading-none text-white">
                        {filterCount}
                      </span>
                    )}
                  </button>
                  <VenueRules />
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            <BrandLogoButton />
            <NotificationBell />
          </>
        )}
      </div>
    </header>
  )
}

/** 首頁's bell (mobile): opens 通知, with the 未讀數 badge. */
function NotificationBell() {
  const label = useNotificationLabel()
  return (
    <Link href="/notifications" aria-label={label} className="relative text-neutral-950 md:hidden">
      <BellRing className="size-6" strokeWidth={1.5} />
      <NotificationBadge />
    </Link>
  )
}

/** 預約's 場館 pill; the booking view owns the filters, so it goes through the filter bridge. */
function BookingVenuePicker() {
  const { venues, venue } = useBookingVenueState()
  return <VenuePill venues={venues} value={venue} onChange={requestSetVenue} />
}
