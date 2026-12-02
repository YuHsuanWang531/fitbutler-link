import { cn } from "@/lib/utils"

/**
 * Grey placeholder block for loading states, with a light sheen sweeping left to right (off when the user prefers
 * reduced motion). Size and shape come from className (radius defaults to 10px).
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden rounded-[10px] bg-neutral-100",
        "after:absolute after:inset-0 after:transform-[translateX(-100%)] after:animate-[skeleton-shimmer_1.5s_ease-in-out_infinite] after:bg-linear-to-r after:from-transparent after:via-white/70 after:to-transparent motion-reduce:after:hidden",
        className
      )}
      {...props}
    />
  )
}
