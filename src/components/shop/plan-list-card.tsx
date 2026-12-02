import Link from "next/link"

import { planInfoTags, priceHint, priceLabel, type Plan } from "@/lib/shop-plans"

/**
 * 方案資訊卡片 (Figma Card_payment): the whole card opens the plan page. Top: 購買類型 tags, 方案名稱 (2 lines max), 資訊標籤 (限購／剩餘／加贈) as small pills. Then 金額 (TWD) and its
 * 輔助說明 underneath.
 */
export function PlanListCard({ plan, href }: { plan: Plan; href: string }) {
  const buyTypes = plan.type === "儲值金" ? [] : plan.buyTypes
  const hint = priceHint(plan)
  const tags = planInfoTags(plan)
  const price = priceLabel(plan)
  return (
    <Link
      href={href}
      className="flex flex-col gap-3 rounded-[10px] border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
    >
      <div className="flex flex-col gap-1">
        {buyTypes.length > 0 && (
          <ul aria-label="方案分類" className="flex flex-wrap gap-1.5">
            {buyTypes.map((t) => (
              <li key={t} className="rounded bg-zinc-100/60 px-1.5 py-0.5 text-sm leading-5 text-muted-foreground">
                {t}
              </li>
            ))}
          </ul>
        )}
        <h2 className="line-clamp-2 text-lg leading-7 font-medium text-black">{plan.title}</h2>
        {tags.length > 0 && (
          <ul aria-label="方案資訊" className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag.kind}
                className="rounded-full border border-neutral-200 bg-white px-2 py-1 text-xs leading-4 text-black"
              >
                {tag.label}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex min-w-0 flex-col">
        <p className="text-xl leading-7 font-medium whitespace-pre text-black">
          {price === "免費" ? price : `${price}  TWD`}
        </p>
        {hint && <p className="truncate text-sm leading-5 text-muted-foreground">{hint}</p>}
      </div>
    </Link>
  )
}
