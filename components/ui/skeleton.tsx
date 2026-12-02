import { cn } from "@/lib/utils";

/**
 * A loading placeholder.
 *
 * Built on the site's `.shimmer` sweep rather than a generic pulse: this
 * component previously shipped shadcn's default `animate-pulse bg-muted`, so
 * every skeleton in a timeline or detail row pulsed grey while the rest of the
 * page swept — two loading languages on one screen. Callers override the radius
 * where the shape differs (avatars use `rounded-full`).
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={cn("shimmer rounded-[2px]", className)} {...props} />;
}

export { Skeleton };
