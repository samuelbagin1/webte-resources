"use client"

import type { TraceData } from "@/lib/scenario/trace"

import { SceneTabs } from "../scene-tabs"
import { TracePlayer } from "./trace-player"

type Props = {
  id: string
  title: string
  snippets: { id: string; label: string; scenario: TraceData }[]
}

/** Záložky úryvkov kódu. */
export function SnippetTabs(props: Props) {
  return (
    <SceneTabs {...props} label={`Úryvok: ${props.title}`}>
      {(snippet, id, title) => <TracePlayer id={id} title={title} scenario={snippet.scenario} />}
    </SceneTabs>
  )
}
