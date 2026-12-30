"use client"

import { useState } from "react"

import { nthCode, type NthBlock } from "@/lib/nth-code"
import type { CssAttach } from "@/lib/scenario/css-columns"

import { AttachSwitch } from "../attach-switch"
import { Cheatsheet } from "../cheatsheet"

/** Celý kód ukážky v dvoch stĺpcoch; riadky vybraných prvkov sú zvýraznené. */
export function NthCodeView(choice: Parameters<typeof nthCode>[0]) {
  const [attach, setAttach] = useState<CssAttach>("internal")
  const code = nthCode(choice)
  const block = ({ title, lang, code, marked }: NthBlock, first = false) => (
    <Cheatsheet
      title={title}
      lang={lang}
      marked={marked}
      actions={first && <AttachSwitch attach={attach} onAttach={setAttach} />}
    >
      {code}
    </Cheatsheet>
  )
  return (
    <div className="grid grid-cols-1 items-start gap-3 @2xl:grid-cols-2">
      <div className="grid min-w-0 grid-cols-1 gap-3">
        {code[attach].map((b, i) => (
          // Prvý blok ostáva pripojený, aby prepínač po stlačení nestratil fokus.
          <div key={i}>{block(b, i === 0)}</div>
        ))}
      </div>
      {block(code.tailwind)}
    </div>
  )
}
