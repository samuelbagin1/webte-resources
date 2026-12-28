"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CssScenario } from "@/lib/scenario/types"

import { InlineText } from "./inline-text"
import { Playground } from "./playground"

/** Jedna éra: rok, názov techniky, hodnotenie a ihrisko. */
export type TimelineItem = {
  id: string
  year: string
  label: string
  /** Krátke hodnotenie (`**tučné**` a `` `kód` `` sa vykreslia). */
  note: string
  scenario: CssScenario
}

/**
 * Časová os techník: záložky s rokmi, pod vybranou hodnotenie a ihrisko.
 * Ovláda sa šípkami ako záložky.
 */
export function Timeline({
  label,
  items,
}: {
  label: string
  items: TimelineItem[]
}) {
  return (
    <Tabs defaultValue={items[0]?.id} className="my-6">
      <TabsList
        aria-label={label}
        className="h-auto! w-full flex-wrap justify-start rounded-2xl"
      >
        {items.map((item) => (
          <TabsTrigger key={item.id} value={item.id} className="h-7 flex-none">
            {item.year} · {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsContent key={item.id} value={item.id}>
          <p data-explanation className="text-sm">
            <InlineText text={item.note} />
          </p>
          <Playground
            title={`${item.year}: ${item.label}`}
            scenario={item.scenario}
          />
        </TabsContent>
      ))}
    </Tabs>
  )
}
