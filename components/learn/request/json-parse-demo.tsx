"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { runSource } from "@/lib/async/run-source"

import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"

const ROUND_TRIP = `const text = '{"cena": 2.5}';
const objekt = JSON.parse(text);
console.log(typeof objekt, objekt.cena);
console.log(JSON.stringify(objekt));`

const BROKEN = `const res = new Response(
  '{"cena": 2,}');
res.json().catch((chyba) =>
  console.log(String(chyba)));`

function Snippet({ title, code }: { title: string; code: string }) {
  const [lines, setLines] = useState<string[]>([])
  function run() {
    setLines([])
    runSource(code, {
      console: { log: (...args: unknown[]) => setLines((l) => [...l, args.map(String).join(" ")]) },
    })
  }
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-medium">{title}</h4>
        <CopyButton text={code} />
      </div>
      <CodeBlock code={code} lang="javascript" />
      <Button size="sm" variant="outline" className="w-fit" onClick={run}>
        Spusti
      </Button>
      <div role="log" aria-label={`Výstup: ${title}`} className="min-h-6 font-mono text-xs leading-5">
        {lines.map((line, i) => (
          <p key={i} className="wrap-anywhere">
            {line}
          </p>
        ))}
      </div>
    </section>
  )
}

/** Prevod textu na objekt a späť a chyba pri neplatnom JSON; kód sa naozaj spustí. */
export function JsonParseDemo() {
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2">
      <Snippet title="JSON.parse a JSON.stringify" code={ROUND_TRIP} />
      <Snippet title="Neplatný JSON v odpovedi" code={BROKEN} />
    </div>
  )
}
