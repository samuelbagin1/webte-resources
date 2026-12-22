"use client"

import { Button } from "@/components/ui/button"
import { asset } from "@/lib/asset"
import { requestSource, type RequestApi } from "@/lib/async/request-source"

import { CodeBlock } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { useRealRequest } from "./use-real-request"

/** Props skutočnej požiadavky. */
export type RealRequestProps = { api?: RequestApi }

const NAME: Record<RequestApi, string> = { fetch: "fetch", xhr: "XMLHttpRequest" }

/** Pošle skutočnú požiadavku na statický súbor webu a vypíše, čo kód zapísal do konzoly. */
export function RealRequest({ api = "fetch" }: RealRequestProps) {
  const { lines, url, start } = useRealRequest(api)
  const found = asset("/api/data.json")
  const missing = asset("/api/chyba.json")
  return (
    <section aria-label={`Skutočná požiadavka cez ${NAME[api]}`} className="my-4 grid min-w-0 gap-2 rounded-xl border bg-card p-3 md:grid-cols-2">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">Spúšťaný kód</h3>
          <CopyButton text={requestSource(api, found)} />
        </div>
        <CodeBlock code={requestSource(api, url ?? found)} lang="javascript" />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => start(found)}>
            Načítaj data.json
          </Button>
          <Button size="sm" variant="outline" onClick={() => start(missing)}>
            Načítaj chýbajúci súbor
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Toto je skutočná požiadavka. Otvor DevTools, záložku Network, a klikni znova.
        </p>
        <div role="log" aria-label="Konzola požiadavky" className="rounded-lg border bg-muted/40 p-2 font-mono text-xs leading-5">
          {lines.length === 0 && <p className="text-muted-foreground">Zatiaľ bez výpisu.</p>}
          {lines.map((line, i) => (
            <p key={i} className="wrap-anywhere">
              {line}
            </p>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Stránka navyše pridá zrušenie požiadavky pri odchode{api === "fetch" && " a vypne cache"}.
        </p>
      </div>
    </section>
  )
}
