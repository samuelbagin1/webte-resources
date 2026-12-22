import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Stĺpec obsahu stránky. `wide` je pre lekciu, ktorej scény potrebujú šírku. */
export function PageBody({ children, wide, className }: { children: ReactNode; wide?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full min-w-0 flex-col px-4 pt-8 pb-16 sm:px-6 md:pt-14 md:pb-24",
        wide ? "max-w-5xl" : "max-w-3xl",
        className
      )}
    >
      {children}
    </div>
  )
}

/** Hlavička stránky: malý riadok nad nadpisom, nadpis, úvodný odsek a údaje o stránke. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  meta,
  titleClassName,
  children,
}: {
  eyebrow?: ReactNode
  title: string
  lead?: ReactNode
  /** Iba pravdivé údaje, napríklad počet lekcií; prázdne položky sa vynechajú. */
  meta?: (string | false | undefined)[]
  titleClassName?: string
  /** Ďalší obsah hlavičky pod údajmi. */
  children?: ReactNode
}) {
  const facts = meta?.filter(Boolean)
  return (
    <header className="mb-10 flex flex-col md:mb-14">
      {eyebrow && <p className="mb-3 font-mono text-xs text-muted-foreground">{eyebrow}</p>}
      <h1
        className={cn(
          "text-3xl leading-tight font-semibold tracking-tight text-balance wrap-anywhere text-heading md:text-[2.5rem]",
          titleClassName
        )}
      >
        {title}
      </h1>
      {lead && <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{lead}</p>}
      {facts && facts.length > 0 && <p className="mt-4 font-mono text-xs text-muted-foreground">{facts.join(" · ")}</p>}
      {children}
    </header>
  )
}
