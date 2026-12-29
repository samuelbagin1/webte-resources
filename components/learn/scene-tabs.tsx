"use client"

import type { ReactNode } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { useSnippetHash } from "./use-snippet-hash"

type Snippet = { id: string; label: string; scenario: { steps: readonly unknown[] } }

/** Props záložiek; `children` vykreslí scénu s id `<id>-<záložka>` a jej názvom. */
export type SceneTabsProps<T extends Snippet> = {
  id: string
  title: string
  /** Prístupný názov zoznamu záložiek. */
  label: string
  snippets: readonly T[]
  children: (snippet: T, id: string, title: string) => ReactNode
}

/** Záložky scén; pripojená je iba vybraná, aby klávesy patrili jej. */
export function SceneTabs<T extends Snippet>({ id, title, label, snippets, children }: SceneTabsProps<T>) {
  const [selected, setSelected] = useSnippetHash(
    id,
    snippets.map((s) => ({ id: s.id, count: s.scenario.steps.length }))
  )
  return (
    <Tabs value={selected} onValueChange={(v) => setSelected(String(v))} className="my-6">
      <TabsList aria-label={label} className="max-w-full flex-wrap gap-1 rounded-2xl group-data-horizontal/tabs:h-auto">
        {snippets.map((s) => (
          <TabsTrigger key={s.id} value={s.id} className="h-8 flex-none">
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {snippets.map((s) => (
        <TabsContent key={s.id} value={s.id}>
          {s.id === selected && children(s, `${id}-${s.id}`, `${title}: ${s.label}`)}
        </TabsContent>
      ))}
    </Tabs>
  )
}
