"use client"

import { useState } from "react"

import {
  AUTO,
  AUTO_HTML,
  autoCss,
  autoExplain,
  autoTailwind,
  type AutoItem,
} from "@/lib/css/flex-items"
import { NAMES } from "@/lib/css/flex-list"

import { DemoCard } from "../demo-card"
import { Choice } from "../demo-controls"

import { GrowCard } from "./grow-card"
import { frame, item, list } from "./sized"
import { WrapCard } from "./wrap-card"

function AutoMarginCard() {
  const [auto, setAuto] = useState<AutoItem>("Domov")
  return (
    <DemoCard
      wide
      title="margin-left: auto"
      gist="Jedna položka odsunie seba aj všetko za sebou."
      explain={autoExplain(auto)}
      css={autoCss(auto)}
      html={AUTO_HTML}
      tailwind={autoTailwind(auto)}
    >
      <div className={frame}>
        <div data-flex-list className={list}>
          {NAMES.map((name) => (
            <div
              key={name}
              className={`${item} px-1.5 sm:px-3`}
              style={{ marginLeft: name === auto ? "auto" : 0 }}
            >
              {name}
            </div>
          ))}
        </div>
      </div>
      <Choice
        label="položka s margin-left: auto"
        options={AUTO}
        value={auto}
        onChange={setAuto}
      />
    </DemoCard>
  )
}

/** Šírka flex položiek: zalomenie a zmenšenie, delenie voľného miesta, automatický okraj. */
export function FlexItems() {
  return (
    <div data-slot="flex-items" className="my-4 flex flex-col gap-4">
      <WrapCard />
      <GrowCard />
      <AutoMarginCard />
    </div>
  )
}
