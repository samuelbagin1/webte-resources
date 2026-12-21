"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { filterTags } from "@/lib/html/filter-tags"
import { TAG_GROUPS, type ObsoleteTag, type TagInfo } from "@/lib/scenario/tags"

import { InlineText } from "../inline-text"
import { TagCard } from "./tag-card"
import { TagDetail } from "./tag-detail"

const ALL = "Všetky"

function Filters({
  query,
  onQuery,
  group,
  onGroup,
}: {
  query: string
  onQuery: (value: string) => void
  group: string
  onGroup: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <Input
        type="search"
        aria-label="Hľadať tag"
        placeholder="Hľadať tag alebo účel"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
      />
      <ToggleGroup
        aria-label="Kategória"
        variant="outline"
        size="sm"
        className="flex-wrap"
        value={[group]}
        onValueChange={(v) => onGroup(String(v.at(-1) ?? ALL))}
      >
        {[ALL, ...TAG_GROUPS].map((g) => (
          <ToggleGroupItem key={g} value={g}>
            {g}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

/** Zastarané prvky: iba zoznam s náhradou. */
function Obsolete({ items }: { items: readonly ObsoleteTag[] }) {
  return (
    <section aria-label="Zastarané prvky" className="rounded-xl border p-3">
      <h3 className="text-sm font-semibold">Zastarané prvky (vybrané)</h3>
      <ul className="mt-1 text-sm">
        {items.map((t) => (
          <li key={t.name}>
            <code className="font-mono">{t.name}</code>: namiesto neho{" "}
            <InlineText text={t.instead} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Props atlasu (MDX: `<TagAtlas tags={tagy} obsolete={zastarane} />`). */
export type TagAtlasProps = {
  tags: readonly TagInfo[]
  obsolete?: readonly ObsoleteTag[]
}

/** Filtrovateľné karty tagov s podrobnosťami v bočnom paneli. */
export function TagAtlas({ tags, obsolete }: TagAtlasProps) {
  const [query, setQuery] = useState("")
  const [group, setGroup] = useState<string>(ALL)
  const [open, setOpen] = useState<TagInfo | null>(null)
  const shown = filterTags(tags, query, group === ALL ? undefined : group)
  return (
    <div data-slot="tag-atlas" className="my-6 flex flex-col gap-3">
      <Filters
        query={query}
        onQuery={setQuery}
        group={group}
        onGroup={setGroup}
      />
      <p role="status" className="text-xs text-muted-foreground">
        Zobrazené tagy: {shown.length} z {tags.length}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((tag) => (
          <TagCard key={tag.name} tag={tag} onOpen={() => setOpen(tag)} />
        ))}
      </ul>
      {obsolete && <Obsolete items={obsolete} />}
      <Sheet
        open={open !== null}
        onOpenChange={(next) => !next && setOpen(null)}
      >
        <SheetContent className="w-full gap-3 sm:max-w-lg">
          {open && (
            <>
              <SheetHeader>
                <SheetTitle className="font-mono">
                  &lt;{open.name}&gt;
                </SheetTitle>
                <SheetDescription>
                  <InlineText text={open.purpose} />
                </SheetDescription>
              </SheetHeader>
              <TagDetail key={open.name} tag={open} />
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
