"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ModelData } from "@/lib/scenario/model"

import { useSnippetHash } from "../use-snippet-hash"
import { ModelPlayer } from "./model-player"

type Props = {
  id: string
  title: string
  snippets: { id: string; label: string; scenario: ModelData }[]
}

/** Záložky scén; pripojená je iba vybraná, aby klávesy patrili jej. */
export function ModelTabs({ id, title, snippets }: Props) {
  const [selected, setSelected] = useSnippetHash(
    id,
    snippets.map((s) => ({ id: s.id, count: s.scenario.steps.length }))
  )
  return (
    <Tabs value={selected} onValueChange={(v) => setSelected(String(v))} className="my-6">
      <TabsList
        aria-label={`Variant: ${title}`}
        className="max-w-full flex-wrap gap-1 rounded-2xl group-data-horizontal/tabs:h-auto"
      >
        {snippets.map((s) => (
          <TabsTrigger key={s.id} value={s.id} className="h-8 flex-none">
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {snippets.map((s) => (
        <TabsContent key={s.id} value={s.id}>
          {s.id === selected && (
            <ModelPlayer id={`${id}-${s.id}`} title={`${title}: ${s.label}`} scenario={s.scenario} />
          )}
        </TabsContent>
      ))}
    </Tabs>
  )
}
