"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { isVoid, type TagInfo } from "@/lib/scenario/tags"
import { cn } from "@/lib/utils"

import { InlineText } from "../inline-text"
import { demoDoc } from "./demo-doc"

/** Štítky tagu: párový alebo prázdny prvok a predvolený `display`. */
export function TagBadges({ tag }: { tag: TagInfo }) {
  return (
    <span className="flex flex-wrap gap-1">
      <Badge variant="outline">
        {isVoid(tag.name) ? "nepárový" : "párový"}
      </Badge>
      <Badge variant="outline" className="font-mono">
        display: {tag.display}
      </Badge>
    </span>
  )
}

/** Karta jedného tagu so živou ukážkou. */
export function TagCard({ tag, onOpen }: { tag: TagInfo; onOpen: () => void }) {
  return (
    <li className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-3 text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-mono text-base font-semibold">
          &lt;{tag.name}&gt;
        </h3>
        <TagBadges tag={tag} />
      </div>
      <p className="text-sm">
        <InlineText text={tag.purpose} />
      </p>
      {tag.demo ? (
        // `inert`: ukážka sa nedá zaostriť ani klikať.
        <iframe
          inert
          loading="lazy"
          sandbox=""
          title={`Ukážka prvku ${tag.name}`}
          srcDoc={demoDoc(tag.demo, tag.mark)}
          className={cn("w-full rounded-lg border bg-white", tag.mark ? "h-32" : "h-24")}
        />
      ) : (
        <pre className="rounded-lg border bg-muted/40 p-2 font-mono text-xs break-all whitespace-pre-wrap">
          {tag.code}
        </pre>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-auto w-fit"
        onClick={onOpen}
      >
        Detail<span className="sr-only"> prvku {tag.name}</span>
      </Button>
    </li>
  )
}
