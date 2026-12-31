"use client"

import { useMemo, useState } from "react"

import { domTree } from "@/lib/css/dom-tree"

import { SelectorLens } from "../selector/selector-lens"
import { SelectorMarks } from "../selector/selector-marks"

import type { OverlayProps } from "./use-overlay-data"
import { useSelectorOverlay } from "./use-selector-overlay"

/** Prekrytie `selector`: obrysy zhôd v náhľade a `SelectorLens` pod ním. */
export function SelectorKind({ context, children }: OverlayProps) {
  const data = useSelectorOverlay(context)
  const tree = useMemo(
    () => domTree(context.scenario.html),
    [context.scenario.html]
  )
  const [picked, setPicked] = useState<string | null>(null)
  const selected =
    data?.matches.find((m) => m.path === picked)?.path ??
    data?.matches[0]?.path ??
    null
  return children({
    layer: data && <SelectorMarks matches={data.matches} selected={selected} />,
    details: data && (
      <SelectorLens
        selector={data.selector}
        tree={tree}
        matches={data.matches}
        selected={selected}
        onSelect={setPicked}
        inherited={data.inherited}
      />
    ),
  })
}
