import type { CSSProperties } from "react"

import type { InheritArrow } from "@/lib/css/inherit-arrows"

import styles from "./inherit-arrows.module.css"

/** O koľko neskôr sa kreslia šípky ďalšej generácie: hodnota najprv príde k rodičovi. */
const GENERATION_MS = 200

/** Šípky dedenia nad stromom; kreslia sa od rodiča k prvku, generácia po generácii. */
export function InheritArrows({ arrows }: { arrows: readonly InheritArrow[] }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
      {arrows.map(({ key, path, head, generation }) => (
        <g key={key} style={{ "--wait": `${generation * GENERATION_MS}ms` } as CSSProperties}>
          <path data-arrow={key} d={path} pathLength={1} fill="none" className={`stroke-muted-foreground ${styles.line}`} />
          <path d={head} className={`fill-foreground ${styles.head}`} />
        </g>
      ))}
    </svg>
  )
}
