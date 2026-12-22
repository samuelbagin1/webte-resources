"use client"

import Link from "next/link"
import type { ReactNode } from "react"

import { InlineText } from "./inline-text"

import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

/** Props pojmu v texte. */
export type TermPopoverProps = {
  /** Pojem v základnom tvare. */
  term: string
  definition: string
  /** Odkaz na pojem v glosári. */
  href: string
  /** Text v lekcii, napríklad skloňovaný tvar. */
  children: ReactNode
}

/**
 * Pojem v texte lekcie: tlačidlo, ktoré klikom, ťuknutím, Enterom alebo
 * medzerníkom otvorí definíciu. Na hoveri nič nezávisí.
 */
export function TermPopover({ term, definition, href, children }: TermPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger className="inline cursor-help rounded-sm text-left underline decoration-dotted decoration-2 underline-offset-4 outline-ring focus-visible:outline-2">
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-72 max-w-[calc(100vw-2rem)] gap-2">
        <PopoverTitle render={<p />}>{term}</PopoverTitle>
        <PopoverDescription>
          <InlineText text={definition} />
        </PopoverDescription>
        <Link href={href} className="w-fit text-primary underline underline-offset-4">
          Otvoriť v glosári
        </Link>
      </PopoverContent>
    </Popover>
  )
}
