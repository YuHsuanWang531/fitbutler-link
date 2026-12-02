import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { MemberMain } from "@/components/member/member-main"
import { MemberPageHeader } from "@/components/member/member-page-header"
import { AuthToggle } from "@/components/member/auth-toggle"
import { PlanCheckout } from "@/components/shop/plan-checkout"
import { plans } from "@/lib/shop-plans"
import { getPlan, getPlanDetail } from "@/lib/shop-plan-detail"
import { MockLoader } from "@/components/member/mock-loader"
import { PlanDetailSkeleton } from "@/components/skeletons/skeletons"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return plans.map((plan) => ({ id: plan.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = getPlan((await params).id)
  return { title: plan ? `${plan.title}｜結帳` : "結帳" }
}

/** 方案內容: opened from a 購買 card's 購買 button. */
export default async function PlanPage({ params }: Props) {
  const plan = getPlan((await params).id)
  if (!plan) notFound()
  return (
    <>
      <MemberPageHeader title="結帳 (1/2)" fallbackHref="/shop" action={<AuthToggle />} />
      <MemberMain className="md:pb-0">
        <MockLoader skeleton={<PlanDetailSkeleton />}>
          <PlanCheckout plan={plan} detail={getPlanDetail(plan)} />
        </MockLoader>
      </MemberMain>
    </>
  )
}
