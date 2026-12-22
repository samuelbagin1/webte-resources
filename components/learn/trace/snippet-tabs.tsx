"use client"

import { useEffect, useState } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { OrderQuestion } from "@/lib/scenario/order-question"
import type { TraceData } from "@/lib/scenario/trace"
import { parseStepHash } from "@/lib/step/hash"

import { OrderQuiz } from "../order-quiz/order-quiz"
import { TracePlayer } from "./trace-player"

type Props = {
  id: string
  title: string
  snippets: { id: string; label: string; scenario: TraceData; order?: OrderQuestion }[]
}

/** Vyberie úryvok, ktorému patrí hash v URL. */
function useSelected({ id, snippets }: Props) {
  const [selected, setSelected] = useState(snippets[0].id)
  useEffect(() => {
    const read = () => {
      const match = snippets.find(
        (s) => parseStepHash(window.location.hash, `${id}-${s.id}`, s.scenario.steps.length) !== null
      )
      if (match) setSelected(match.id)
    }
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [id, snippets])
  return [selected, setSelected] as const
}

/** Záložky úryvkov; pripojená je iba vybraná scéna, aby klávesy patrili jej. */
export function SnippetTabs(props: Props) {
  const [selected, setSelected] = useSelected(props)
  return (
    <Tabs value={selected} onValueChange={(v) => setSelected(String(v))} className="my-6">
      <TabsList
        aria-label={`Úryvok: ${props.title}`}
        className="max-w-full flex-wrap gap-1 rounded-2xl group-data-horizontal/tabs:h-auto"
      >
        {props.snippets.map((s) => (
          <TabsTrigger key={s.id} value={s.id} className="h-8 flex-none">
            {s.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {props.snippets.map((s) => (
        <TabsContent key={s.id} value={s.id}>
          {s.id === selected && s.order && (
            <OrderQuiz
              {...s.order}
              title="Predpoveď: zoraď výpisy"
              label={`Predpoveď poradia: ${s.label}`}
              listLabel="Poradie výpisov"
              help="Zoraď výpisy, kým kód neprekrokuješ. Ťahaj ich, alebo vyber medzerníkom, presuň šípkami a potvrď medzerníkom."
            />
          )}
          {s.id === selected && (
            <TracePlayer id={`${props.id}-${s.id}`} title={`${props.title}: ${s.label}`} scenario={s.scenario} />
          )}
        </TabsContent>
      ))}
    </Tabs>
  )
}
