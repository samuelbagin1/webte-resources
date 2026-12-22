"use client"

import { CheckIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LEAK_TABS } from "@/lib/memory/leak-info"
import type { LeakId, LeakVariant } from "@/lib/memory/leak-sources"

import { LeakPanel } from "./leak-panel"

const VARIANTS: { id: LeakVariant; label: string }[] = [
  { id: "unik", label: "Únik" },
  { id: "oprava", label: "Oprava" },
]

/** Prepínač únik ↔ oprava; prepnutie zruší beh predošlého variantu. */
function Leak({ leak }: { leak: LeakId }) {
  const [variant, setVariant] = useState<LeakVariant>("unik")
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div role="group" aria-label="Variant kódu" className="flex flex-wrap gap-2">
        {VARIANTS.map(({ id, label }) => (
          <Button key={id} size="sm" variant={id === variant ? "default" : "outline"} aria-pressed={id === variant} onClick={() => setVariant(id)}>
            {id === variant && <CheckIcon data-icon="inline-start" />}
            {label}
          </Button>
        ))}
      </div>
      <LeakPanel key={variant} leak={leak} variant={variant} />
    </div>
  )
}

/**
 * Štyri úniky pamäte v záložkách. Zobrazený kód sa naozaj spúšťa v skrytom
 * iframe; nezvolená záložka je odpojená, takže jej registrácie zaniknú.
 */
export function LeakDemo() {
  return (
    <Tabs defaultValue="listener" className="my-6">
      <TabsList aria-label="Druh úniku" className="max-w-full flex-wrap gap-1 rounded-2xl group-data-horizontal/tabs:h-auto">
        {LEAK_TABS.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id} className="h-8 flex-none">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {LEAK_TABS.map((tab) => (
        <TabsContent key={tab.id} value={tab.id}>
          <Leak leak={tab.id} />
        </TabsContent>
      ))}
    </Tabs>
  )
}
