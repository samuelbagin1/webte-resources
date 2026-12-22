import Link from "next/link"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type P<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>

/** Predvolený štýl prvkov MDX prózy (iba semantické tokeny). */
export const prose = {
  h2: ({ className, ...p }: P<"h2">) => (
    <h2
      className={cn(
        "mt-10 mb-3 text-xl font-semibold text-foreground",
        className
      )}
      {...p}
    />
  ),
  h3: ({ className, ...p }: P<"h3">) => (
    <h3
      className={cn(
        "mt-6 mb-2 text-lg font-semibold text-foreground",
        className
      )}
      {...p}
    />
  ),
  p: ({ className, ...p }: P<"p">) => (
    <p
      className={cn("my-3 max-w-3xl leading-7 text-foreground", className)}
      {...p}
    />
  ),
  ul: ({ className, ...p }: P<"ul">) => (
    <ul
      className={cn("my-3 max-w-3xl list-disc space-y-1 pl-6", className)}
      {...p}
    />
  ),
  ol: ({ className, ...p }: P<"ol">) => (
    <ol
      className={cn("my-3 max-w-3xl list-decimal space-y-1 pl-6", className)}
      {...p}
    />
  ),
  li: ({ className, ...p }: P<"li">) => (
    <li className={cn("leading-7", className)} {...p} />
  ),
  code: ({ className, ...p }: P<"code">) => (
    <code
      className={cn(
        "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]",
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
