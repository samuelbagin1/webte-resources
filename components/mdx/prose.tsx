import Link from "next/link"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type P<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>

/** Predvolený štýl prvkov MDX prózy (iba semantické tokeny). */
export const prose = {
  h2: ({ className, ...p }: P<"h2">) => (
    <h2
      className={cn(
        "mt-14 mb-4 text-xl font-semibold tracking-tight text-heading",
        className
      )}
      {...p}
    />
  ),
  h3: ({ className, ...p }: P<"h3">) => (
    <h3
      className={cn(
        "mt-8 mb-2 text-base font-semibold text-heading",
        className
      )}
      {...p}
    />
  ),
  p: ({ className, ...p }: P<"p">) => (
    <p
      className={cn("my-4 max-w-2xl leading-7 text-muted-foreground", className)}
      {...p}
    />
  ),
  ul: ({ className, ...p }: P<"ul">) => (
    <ul
      className={cn("my-4 max-w-2xl list-['–'] space-y-2 pl-3 text-muted-foreground [&>li]:pl-3", className)}
      {...p}
    />
  ),
  ol: ({ className, ...p }: P<"ol">) => (
    <ol
      className={cn("my-4 max-w-2xl list-decimal space-y-2 pl-6 text-muted-foreground", className)}
      {...p}
    />
  ),
  li: ({ className, ...p }: P<"li">) => (
    <li className={cn("leading-7", className)} {...p} />
  ),
  strong: ({ className, ...p }: P<"strong">) => (
    <strong className={cn("font-semibold text-foreground", className)} {...p} />
  ),
  code: ({ className, ...p }: P<"code">) => (
    <code
      className={cn(
        "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground",
        className
      )}
      {...p}
    />
  ),
  a: ({ className, href = "", ...p }: P<"a">) => {
    const styles = cn("text-primary underline underline-offset-4", className)
    // `next/link` doplní `basePath`, ktorý web má na GitHub Pages.
    return href.startsWith("/") ? (
      <Link className={styles} href={href} {...p} />
    ) : (
      <a className={styles} href={href} {...p} />
    )
  },
}
