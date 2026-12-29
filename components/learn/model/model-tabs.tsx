"use client"

import type { ModelData } from "@/lib/scenario/model"

import { SceneTabs } from "../scene-tabs"
import { ModelPlayer } from "./model-player"

type Props = {
  id: string
  title: string
  snippets: { id: string; label: string; scenario: ModelData }[]
}

/** Záložky scén nad modelom. */
export function ModelTabs(props: Props) {
  return (
    <SceneTabs {...props} label={`Variant: ${props.title}`}>
      {(snippet, id, title) => <ModelPlayer id={id} title={title} scenario={snippet.scenario} />}
    </SceneTabs>
  )
}
