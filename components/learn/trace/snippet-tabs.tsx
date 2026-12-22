"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { OrderQuestion } from "@/lib/scenario/order-question"
import type { TraceData } from "@/lib/scenario/trace"

import { OrderQuiz } from "../order-quiz/order-quiz"
import { useSnippetHash } from "../use-snippet-hash"
import { TracePlayer } from "./trace-player"

type Props = {
  id: string
  title: string
  snippets: { id: string; label: string; scenario: TraceData; order?: OrderQuestion }[]
}

/** Záložky úryvkov; pripojená je iba vybraná scéna, aby klávesy patrili jej. */
export function SnippetTabs(props: Props) {
  const [selected, setSelected] = useSnippetHash(
    props.id,
    props.snippets.map((s) => ({ id: s.id, count: s.scenario.steps.length }))
  )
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
