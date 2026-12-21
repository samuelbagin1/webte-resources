"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { HighlightLang } from "@/lib/highlight"

import { Cheatsheet } from "./cheatsheet"
import { InlineText } from "./inline-text"

/** Jedna záložka: veta o zápise a súbory, ktoré prehliadač stiahne. */
export type FileTab = {
  id: string
  label: string
  note: string
  files: { name: string; lang: HighlightLang; code: string }[]
}

/** Props `FileTabs`. */
export type FileTabsProps = {
  /** Prístupný názov zoznamu záložiek. */
  label: string
  tabs: readonly FileTab[]
}

/** Záložky so súbormi: kde je zapísané CSS a koľko súborov sa sťahuje. */
export function FileTabs({ label, tabs }: FileTabsProps) {
  return (
    <Tabs defaultValue={tabs[0]?.id} className="my-4">
      <TabsList aria-label={label}>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="flex flex-col gap-2">
          <p className="text-sm">
            <InlineText text={tab.note} />
          </p>
          {tab.files.map((file) => (
            <Cheatsheet key={file.name} title={file.name} lang={file.lang}>
              {file.code}
            </Cheatsheet>
          ))}
        </TabsContent>
      ))}
    </Tabs>
  )
}
