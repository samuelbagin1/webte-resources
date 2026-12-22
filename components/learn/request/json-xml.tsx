"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { jsonKeys, keyLines } from "@/lib/json/link-lines"
import { cn } from "@/lib/utils"

import { CopyButton } from "../code-panel/copy-button"
import { JsonViewer } from "./json-viewer"

/** Props porovnania; texty sú obsah súborov `data.json` a `data.xml`. */
export type JsonXmlProps = { json: string; xml: string }

const bytes = (text: string) => new TextEncoder().encode(text).length

type PaneProps = { name: string; text: string; marked: number[]; onHover: (line: string) => void }

function Pane({ name, text, marked, onHover }: PaneProps) {
  return (
    <section aria-label={name} className="min-w-0 rounded-xl border bg-muted/40 p-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">
          {name} · <span data-bytes className="tabular-nums">{bytes(text)} B</span>
        </h3>
        <CopyButton text={text} />
      </div>
      <pre tabIndex={0} className="max-h-96 overflow-auto font-mono text-xs leading-5 whitespace-pre-wrap wrap-anywhere">
        {text.trimEnd().split("\n").map((line, i) => (
          <span key={i} data-linked={marked.includes(i)} onMouseEnter={() => onHover(line)} className={cn("block border-l-4 border-transparent pl-1", marked.includes(i) && "border-foreground bg-diff-changed")}>
            {line}
          </span>
        ))}
      </pre>
    </section>
  )
}

/** Rovnaké dáta ako JSON a XML: veľkosť v bajtoch, prepojené kľúče a strom objektu. */
export function JsonXml({ json, xml }: JsonXmlProps) {
  const keys = jsonKeys(json)
  const [key, setKey] = useState("nazov")
  const marked = keyLines(json, xml, key)
  const hover = (line: string) => {
    const found = keys.find((k) => line.includes(`"${k}":`) || line.includes(`<${k}>`))
    if (found) setKey(found)
  }
  return (
    <section aria-label="JSON a XML" className="my-4 flex min-w-0 flex-col gap-2">
      <div role="group" aria-label="Zvýrazniť kľúč" className="flex flex-wrap items-center gap-1.5">
        {keys.map((k) => (
          <Button key={k} size="sm" variant={k === key ? "default" : "outline"} aria-pressed={k === key} onClick={() => setKey(k)}>
            {k}
          </Button>
        ))}
      </div>
      <div className="grid min-w-0 gap-2 md:grid-cols-2">
        <Pane name="data.json" text={json} marked={marked.json} onHover={hover} />
        <Pane name="data.xml" text={xml} marked={marked.xml} onHover={hover} />
      </div>
      <p className="text-sm">
        XML má pri tých istých dátach o <strong className="tabular-nums">{bytes(xml) - bytes(json)} B</strong> viac, lebo názov prvku sa zapisuje na začiatku aj na konci.
      </p>
      <section aria-label="Objekt po sparsovaní" className="rounded-xl border bg-card p-2">
        <h3 className="mb-1 text-sm font-medium">
          Objekt po <code>JSON.parse</code>
        </h3>
        <JsonViewer value={JSON.parse(json)} label="Objekt z data.json" highlight={key} />
      </section>
    </section>
  )
}
