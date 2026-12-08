import { MemberMain } from "@/components/member/member-main"
import { MemberPageHeader } from "@/components/member/member-page-header"

/** A page that's linked to but not designed yet: its header, then 此頁面尚在規劃中. */
export function ComingSoonPage({
  title,
  fallbackHref,
  children,
}: {
  title: string
  fallbackHref?: string
  children?: React.ReactNode
}) {
  return (
    <>
      <MemberPageHeader title={title} fallbackHref={fallbackHref} />
      <MemberMain className="pb-[env(safe-area-inset-bottom)] md:pb-0">
        <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="text-sm leading-5 text-muted-foreground">此頁面尚在規劃中</p>
          {children}
        </div>
      </MemberMain>
    </>
  )
}
