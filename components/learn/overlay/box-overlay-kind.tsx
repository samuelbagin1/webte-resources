"use client"

import { useState } from "react"

import { BOX_LAYERS, type BoxLayer } from "@/lib/css/box-model"

import { BoxModel } from "../box/box-model"
import { BoxOverlay } from "../box/box-overlay"

import { useBoxOverlay } from "./use-box-overlay"
import type { OverlayProps } from "./use-overlay-data"

/** Prekrytie `box`: vrstvy box modelu nad prvkami a diagram s číslami pod náhľadom. */
export function BoxKind({ context, children }: OverlayProps) {
  const data = useBoxOverlay(context)
  const [visible, setVisible] = useState<readonly BoxLayer[]>(BOX_LAYERS)
  const [picked, setPicked] = useState(0)
  const selected = picked < (data?.boxes.length ?? 0) ? picked : 0
  const toggle = (layer: BoxLayer) =>
    setVisible((v) =>
      v.includes(layer) ? v.filter((l) => l !== layer) : [...v, layer]
    )
  return children({
    layer: data && (
      <BoxOverlay boxes={data.boxes} selected={selected} visible={visible} />
    ),
    details: data && (
      <BoxModel
        selector={data.selector}
        boxes={data.boxes}
        selected={selected}
        onSelect={setPicked}
        visible={visible}
        onToggle={toggle}
      />
    ),
  })
}
