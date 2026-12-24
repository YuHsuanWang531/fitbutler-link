"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { ChevronLeft, XIcon } from "lucide-react"

import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useMediaQuery } from "@/hooks/use-media-query"
import { TeacherProfile } from "@/components/member/teacher-profile"
import { TeacherTile } from "@/components/member/teacher-carousel"
import { getTeacher, teachers } from "@/lib/member-teachers"

/** Same as the 老師介紹 list page: the first ten for now. */
const LIST_LIMIT = 10

/**
 * 查看老師介紹 on the plan page, as a bottom sheet (a centred dialog from md up). With a teacher picked it opens on that teacher's 老師介紹; without one
 * on the 老師介紹 list, where a tile opens that teacher inside the sheet. A teacher always has ← back to the list. No
 * 團課內容／購買私教課 here. Moving between list and teacher slides in like a page push (from the right, back from the
 * left); a teacher starts at the top and going back returns the list to where it was scrolled.
 */
export function TeacherSheet({
  teacherId,
  open,
  onOpenChange,
}: {
  teacherId: string
  open: boolean
  onOpenChange(open: boolean): void
}) {
  // null = what the sheet opens on (the picked teacher, else the list); "list" or a teacher id once the member moves.
  const [view, setView] = useState<string | null>(null)
  const shown = view ?? (teacherId || "list")
  const teacher = shown === "list" ? undefined : getTeacher(shown)

  // Which way the last move went, for the slide; null on open (no slide, the sheet itself animates in).
  const [dir, setDir] = useState<"forward" | "back" | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const listScroll = useRef(0)
  const go = (next: string) => {
    if (next === "list") setDir("back")
    else {
      listScroll.current = scroller.current?.scrollTop ?? 0
      setDir("forward")
    }
    setView(next)
  }
  // Before paint: a teacher opens at its top, the list comes back where it was.
  useLayoutEffect(() => {
    if (!scroller.current || dir === null) return
    scroller.current.scrollTop = dir === "back" ? listScroll.current : 0
  }, [shown, dir])

  const isDesktop = useMediaQuery("(min-width: 768px)")
  const change = (next: boolean) => {
    if (!next) {
      setView(null)
      setDir(null)
      listScroll.current = 0
    }
    onOpenChange(next)
  }
  const body = (Header: typeof SheetHeader, Title: typeof SheetTitle, Close: typeof SheetClose) => (
    <>
      <Header className="relative shrink-0 items-center px-12 pt-5 pb-4 text-center">
        {teacher && (
          <button
            type="button"
            aria-label="回到老師列表"
            onClick={() => go("list")}
            className="absolute top-5 left-4 text-neutral-950"
          >
            <ChevronLeft className="size-6" strokeWidth={1.5} />
          </button>
        )}
        <Title className="text-lg leading-7 font-medium">老師介紹</Title>
        <Close aria-label="關閉" className="absolute top-5 right-4 text-neutral-950">
          <XIcon className="size-6" strokeWidth={1.5} />
        </Close>
      </Header>
      <div ref={scroller} className="min-h-0 overflow-x-hidden overflow-y-auto">
        {/* Keyed by view so each move replays the slide; GPU-only (transform + opacity), 250ms ease-out. */}
        <div
          key={shown}
          className={
            dir === null
              ? undefined
              : `animate-in duration-250 ease-out fade-in-0 motion-reduce:animate-none ${
                  dir === "forward" ? "slide-in-from-right-12" : "slide-in-from-left-12"
                }`
          }
        >
          {teacher ? (
            <TeacherProfile
              key={teacher.id}
              teacher={teacher}
              className="pt-0 md:pt-0"
              renderName={(name) => <h3 className="text-2xl leading-8 font-medium">{name}</h3>}
            />
          ) : (
            <ul className="grid grid-cols-2 gap-x-2 gap-y-4 px-4 pb-4">
              {teachers.slice(0, LIST_LIMIT).map((t) => (
                <li key={t.id} className="min-w-0">
                  <TeacherTile teacher={t} sizes="(max-width: 767px) 50vw, 240px" onSelect={() => go(t.id)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )

  return isDesktop ? (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="flex max-h-[85dvh] flex-col gap-0 p-0 sm:max-w-[500px]"
      >
        {body(DialogHeader, DialogTitle, DialogClose)}
      </DialogContent>
    </Dialog>
  ) : (
    <Sheet open={open} onOpenChange={change}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        aria-describedby={undefined}
        className="max-h-[90dvh] gap-0 rounded-t-[10px] pb-[env(safe-area-inset-bottom)]"
      >
        {body(SheetHeader, SheetTitle, SheetClose)}
      </SheetContent>
    </Sheet>
  )
}
