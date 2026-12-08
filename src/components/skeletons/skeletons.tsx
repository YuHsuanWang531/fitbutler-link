import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading placeholders, drawn to the same layout as the content they stand in for. */

function SectionHeading({ withAction = false }: { withAction?: boolean }) {
  return (
    <div className="flex h-7 items-center justify-between px-4 lg:px-6">
      <Skeleton className="h-6 w-24" />
      {withAction && <Skeleton className="h-5 w-12" />}
    </div>
  )
}

function TextLines({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {lines.map((w, i) => (
        <Skeleton key={i} className={cn("h-4", w)} />
      ))}
    </div>
  )
}

/** A centred 361-wide image slide (banners, news / venue galleries) with its dots. */
function CarouselSlide({ aspect }: { aspect: string }) {
  return (
    <div className="flex flex-col items-center gap-4 px-4">
      <Skeleton className={cn("w-full max-w-[361px]", aspect)} />
      <div className="flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="size-1.5 rounded-full" />
        ))}
      </div>
    </div>
  )
}

/** 首頁: banner, 我和你說, 老師介紹, 課程介紹, 場館一覽. */
export function HomeSkeleton() {
  return (
    <>
      <CarouselSlide aspect="aspect-[361/203]" />

      <section className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="flex h-[30px] items-center">
          <Skeleton className="h-6 w-24" />
        </div>
        <ul className="flex flex-col gap-6">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-3">
              <div className="flex w-8 shrink-0 flex-col items-center gap-1 self-start">
                <Skeleton className="h-6 w-7" />
                <Skeleton className="h-3 w-8" />
              </div>
              <div className="h-23 w-px shrink-0 bg-neutral-100" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-10 rounded" />
                <Skeleton className="h-5 w-4/5" />
                <TextLines lines={["w-full", "w-2/3"]} />
              </div>
              <Skeleton className="size-[85px] shrink-0" />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading withAction />
        <div className="flex gap-3 overflow-hidden px-4 lg:px-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex w-[150px] shrink-0 flex-col items-center gap-2">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading withAction />
        <div className="flex gap-3 overflow-hidden px-4 lg:px-6">
          {[0, 1].map((i) => (
            <div key={i} className="flex w-[200px] shrink-0 flex-col gap-2">
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading />
        <div className="flex gap-2 overflow-hidden px-4 lg:px-6">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="flex w-[257px] shrink-0 flex-col overflow-hidden rounded-[10px] border border-neutral-200"
            >
              <Skeleton className="h-[170px] rounded-none" />
              <div className="flex flex-col gap-2 p-3">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <div className="flex gap-2 pt-1">
                  {[0, 1, 2].map((j) => (
                    <Skeleton key={j} className="size-6 rounded-full" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

/** 購買 list: plan cards (tags, name, info pills, price). */
export function PlanListSkeleton({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-3 px-4 pb-6 md:px-7", className)}>
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="flex flex-col gap-3 rounded-[10px] border border-neutral-200 p-4">
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              <Skeleton className="h-6 w-12 rounded" />
              <Skeleton className="h-6 w-12 rounded" />
            </div>
            <Skeleton className="h-6 w-4/5" />
            <div className="flex gap-1.5">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** 課程介紹 / 老師介紹 lists: a 2-column (lg: 3) grid of tiles. */
export function TileGridSkeleton({ variant }: { variant: "course" | "teacher" }) {
  return (
    <ul className="grid grid-cols-2 gap-x-2 gap-y-4 px-4 py-4 md:pt-3 lg:grid-cols-3 lg:gap-x-3 lg:px-6">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <li key={i} className={cn("flex min-w-0 flex-col gap-2", variant === "teacher" && "items-center")}>
          <Skeleton className={cn("w-full", variant === "course" ? "aspect-[4/3]" : "aspect-square")} />
          <Skeleton className={cn("h-5", variant === "course" ? "w-3/4" : "w-2/3")} />
          {variant === "teacher" && <Skeleton className="h-4 w-1/2" />}
        </li>
      ))}
    </ul>
  )
}

/**
 * Detail pages: a hero image, then title block and paragraphs.
 * `wide`: full-width image (課程資訊). `gallery`: centred 361 slide (我和你說 / 場館). `portrait`: square photo,
 * centred name (老師).
 */
export function DetailSkeleton({ hero }: { hero: "wide" | "gallery" | "portrait" }) {
  return (
    <div className="flex flex-col gap-6 py-4 md:pt-3">
      {hero === "wide" && (
        <div className="px-4 lg:px-6">
          <Skeleton className="aspect-[361/240] w-full" />
        </div>
      )}
      {hero === "gallery" && <CarouselSlide aspect="aspect-[361/240]" />}
      {hero === "portrait" && (
        <div className="flex justify-center">
          <Skeleton className="aspect-square w-[250px] md:w-[300px]" />
        </div>
      )}

      <div className="flex flex-col gap-6 px-4 lg:px-6">
        {hero === "portrait" ? (
          <div className="flex flex-col items-center gap-2">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-5 w-24" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-12 rounded" />
            <Skeleton className="h-7 w-4/5" />
            <Skeleton className="h-4 w-24" />
          </div>
        )}
        <Skeleton className="h-11 w-full" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-24" />
          <TextLines lines={["w-full", "w-full", "w-11/12", "w-full", "w-3/5"]} />
        </div>
      </div>
    </div>
  )
}

/** 方案內容: name and description, then a few field blocks. */
export function PlanDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 px-4 pt-4 pb-8 lg:px-6">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-3/4" />
        <TextLines lines={["w-full", "w-full", "w-1/2"]} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  )
}

/** 預約 timeline: a class card (time | divider | venue, name, teacher). */
export function ClassCardSkeleton() {
  // A few large blocks (time, title, body) at the real card's height, rather than one per line of text.
  return (
    <div className="flex items-start gap-4 px-4 py-3">
      <Skeleton className="h-12 w-12 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-[88px] w-full" />
      </div>
    </div>
  )
}

/** 我的: 個人資料, 重要提醒, 即將到來的預約 and the 權益 row. */
export function MeSkeleton() {
  return (
    <div className="flex flex-col gap-6 px-4 pt-4 pb-10 lg:px-6">
      <Skeleton className="h-[50px] w-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-[70px] w-full" />
        <Skeleton className="h-[70px] w-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-[156px] w-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-32" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-[104px] w-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-7 w-24" />
        <div className="flex gap-2 overflow-hidden">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-[180px] w-80 shrink-0" />
          ))}
        </div>
      </div>
    </div>
  )
}
