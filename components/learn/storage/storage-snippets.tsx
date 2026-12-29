"use client"

import type { StorageScenario } from "@/lib/scenario/storage"

import { SceneTabs } from "../scene-tabs"
import { StorageScene } from "./storage-scene"

type Props = {
  id: string
  title: string
  snippets: { id: string; label: string; scenario: StorageScenario }[]
}

/** Záložky scén nad skutočným úložiskom. */
export function StorageSnippets(props: Props) {
  return (
    <SceneTabs {...props} label={`Variant: ${props.title}`}>
      {(snippet, id, title) => <StorageScene id={id} title={title} scenario={snippet.scenario} />}
    </SceneTabs>
  )
}
