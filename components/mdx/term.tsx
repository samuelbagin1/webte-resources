import { TermPopover } from "@/components/learn/term-popover"
import { getGlossary } from "@/lib/content"
import { termHref } from "@/lib/content/nav"

/**
 * `<Term>kaskáda</Term>` alebo `<Term term="kaskáda">kaskádou</Term>`: pojem
 * z `content/_glossary.json` s definíciou. Neznámy pojem zastaví build.
 */
export function Term({ term, children }: { term?: string; children: string }) {
  const name = term ?? children
  const entry = getGlossary().find((item) => item.term === name)
  if (!entry) throw new Error(`<Term>: pojem „${name}“ nie je v content/_glossary.json.`)
  return (
    <TermPopover term={entry.term} definition={entry.definition} href={termHref(entry.term)}>
      {children}
    </TermPopover>
  )
}
