"use client"

import { Badge } from "@/components/ui/badge"
import { mdnUrl, type TagInfo } from "@/lib/scenario/tags"
import { cn } from "@/lib/utils"

import { ChangeLog } from "../change-log"
import { InlineText } from "../inline-text"
import { Sandbox } from "../sandbox/sandbox"
import { PathExplorer } from "./path-explorer"
import { TagBadges } from "./tag-card"
import { useTagDefaults } from "./use-tag-defaults"

/** Predvolený štýl: ukážka v iframe a rozdiely oproti `div`. */
function Defaults({ tag }: { tag: TagInfo }) {
  const { sandbox, rows } = useTagDefaults(tag)
  return (
    <>
      <Sandbox
        iframeRef={sandbox.iframeRef}
        srcdoc={sandbox.srcdoc}
        title={`Náhľad prvku ${tag.name} a porovnávacieho div`}
        className={cn("w-full shrink-0 rounded-lg border bg-white", tag.mark ? "h-40" : "h-32")}
      />
      <ChangeLog
        title="Predvolený štýl prehliadača oproti div"
        rows={rows?.rows ?? []}
        more={rows?.more}
        isEmpty={rows?.isEmpty}
        pending={!rows}
      />
    </>
  )
}

function Attributes({ tag }: { tag: TagInfo }) {
  if (!tag.attributes) return null
  return (
    <section className="flex flex-col gap-1">
      <h3 className="text-sm font-semibold">Dôležité atribúty</h3>
      <dl className="text-sm">
        {tag.attributes.map((a) => (
          <div key={a.name} className="flex flex-wrap gap-x-2">
            <dt className="font-mono">{a.name}</dt>
            <dd className="text-muted-foreground">
              <InlineText text={a.note} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Kód príkladu; pri celej tabuľke zvýrazní značky opisovaného tagu. */
function TagCode({ tag }: { tag: TagInfo }) {
  const text = tag.demo?.replace(/data:[^"]*/g, "obrazok.svg") ?? tag.code ?? ""
  if (!tag.mark) return text
  // Zachytená skupina ostane vo výsledku na nepárnych miestach.
  return text.split(new RegExp(`(</?${tag.name}\\b[^>]*>)`)).map((part, i) =>
    i % 2 ? <mark key={i} className="bg-transparent font-bold text-primary">{part}</mark> : part
  )
}

/** Obsah panela s podrobnosťami jedného tagu. */
export function TagDetail({ tag }: { tag: TagInfo }) {
  return (
    <div className="flex flex-col gap-3 overflow-y-auto px-6 pb-6">
      <TagBadges tag={tag} />
      <p className="flex flex-wrap items-center gap-1 text-sm">
        <span>Kategórie obsahu:</span>
        {tag.categories.length === 0 ? (
          <span>žiadne (prvok má určené miesto v rodičovi)</span>
        ) : (
          tag.categories.map((c) => (
            <Badge key={c} variant="secondary" className="font-mono">
              {c}
            </Badge>
          ))
        )}
      </p>
      <pre
        tabIndex={0}
        aria-label="Príklad kódu"
        className="shrink-0 overflow-x-auto rounded-lg border bg-muted/40 p-2 font-mono text-xs"
      >
        {/* `data:` obrázok by zahltil príklad, preto sa ukáže názov súboru. */}
        <TagCode tag={tag} />
      </pre>
      {tag.demo && <Defaults tag={tag} />}
      <Attributes tag={tag} />
      {tag.use && (
        <p className="text-sm">
          <strong>Kedy použiť: </strong>
          <InlineText text={tag.use} />
        </p>
      )}
      {tag.name === "a" && <PathExplorer />}
      <a
        href={mdnUrl(tag.name)}
        target="_blank"
        rel="noreferrer"
        className="text-sm underline underline-offset-4"
      >
        {tag.name} na MDN (po anglicky)
      </a>
    </div>
  )
}
