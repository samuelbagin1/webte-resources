"use client"

import { useState } from "react"

import { BoxModel, type BoxModelProps } from "@/components/learn/box/box-model"
import {
  SelectorLens,
  type SelectorLensProps,
} from "@/components/learn/selector/selector-lens"
import { BOX_LAYERS, type BoxLayer } from "@/lib/css/box-model"

/** Klientsky obal pre `BoxModel`: vrstvy a výber prvku drží katalóg. */
export function BoxModelDemo(props: Pick<BoxModelProps, "selector" | "boxes">) {
  const [visible, setVisible] = useState<readonly BoxLayer[]>(BOX_LAYERS)
  const [selected, setSelected] = useState(0)
  return (
    <BoxModel
      {...props}
      selected={selected}
      onSelect={setSelected}
      visible={visible}
      onToggle={(layer) =>
        setVisible((v) =>
          v.includes(layer) ? v.filter((l) => l !== layer) : [...v, layer]
        )
      }
    />
  )
}

/** Klientsky obal pre `SelectorLens`: výber zhody drží katalóg. */
export function SelectorLensDemo(props: Omit<SelectorLensProps, "onSelect">) {
  const [selected, setSelected] = useState(props.selected)
  return <SelectorLens {...props} selected={selected} onSelect={setSelected} />
}
