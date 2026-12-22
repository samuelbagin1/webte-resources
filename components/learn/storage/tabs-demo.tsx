"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { asset } from "@/lib/asset"
import { cn } from "@/lib/utils"

import { ChangeLog } from "../change-log"
import { summaryRow } from "../summary-row"
import { useTabsDemo } from "./use-tabs-demo"

/** Props ukážky tabov; `path` je `path` cookies pri čistení. */
export type TabsDemoProps = { path?: string }

function Box({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-2 rounded-lg border bg-card p-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{note}</p>
      {children}
    </section>
  )
}

/** Nový tab tej istej lekcie pri tejto ukážke; bez `noopener` dostane kópiu `sessionStorage`. */
function open(features?: string) {
  window.open(`${window.location.pathname}#taby`, "_blank", features)
}

/** Skutočné `localStorage` a `sessionStorage` v dvoch taboch a udalosť `storage`. */
export function TabsDemo({ path = asset("/") }: TabsDemoProps) {
  const demo = useTabsDemo(path)
  const dark = demo.shared === "tmavy"
  return (
    <section id="taby" aria-label="Taby a udalosť storage" className="my-4 flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/30 p-3">
      <div className="grid min-w-0 gap-2 md:grid-cols-2">
        <Box title="Tento tab: sessionStorage" note="Každý tab má vlastnú hodnotu. Prežije obnovenie, nie zatvorenie tabu.">
          <p className="font-mono text-2xl" data-tab-value>
            {demo.tab ?? "nič"}
          </p>
          <Button size="sm" className="w-fit" disabled={!demo.ready} onClick={demo.count}>
            Zvýš počítadlo tabu
          </Button>
        </Box>
        <Box title="Všetky taby: localStorage" note="Jedna hodnota pre všetky taby tohto pôvodu. Ostáva aj po zatvorení prehliadača.">
          <p data-card className={cn("rounded-lg border-2 p-3 text-sm font-medium", dark ? "border-loblolly-700 bg-loblolly-950 text-loblolly-50" : "bg-loblolly-50 text-loblolly-950")}>
            Ukážková karta: {dark ? "tmavá téma" : "svetlá téma"}
          </p>
          <Button size="sm" className="w-fit" disabled={!demo.ready} onClick={demo.toggle}>
            Prepni tému karty
          </Button>
        </Box>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => open()}>
          Otvor v novom tabe
        </Button>
        <Button size="sm" variant="outline" onClick={() => open("noopener")}>
          Otvor s noopener
        </Button>
        <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
          Obnov stránku
        </Button>
        <Button size="sm" variant="outline" disabled={!demo.ready} onClick={demo.clean}>
          Vyčistiť demo
        </Button>
      </div>
      {demo.error && (
        <Alert variant="destructive">
          <AlertTitle>Úložisko nie je dostupné alebo je plné</AlertTitle>
          <AlertDescription>{demo.error}</AlertDescription>
        </Alert>
      )}
      {demo.rows.length > 0 && <ChangeLog rows={demo.rows.map(summaryRow)} />}
      <section aria-label="Udalosti storage" className="rounded-lg border bg-card p-3">
        <h3 className="text-xs font-medium text-muted-foreground">Udalosti storage v tomto tabe</h3>
        <ul aria-live="polite" className="font-mono text-xs leading-5">
          {demo.events.map((event, i) => (
            <li key={i} className="wrap-anywhere">
              {event}
            </li>
          ))}
        </ul>
        {demo.events.length === 0 && <p className="text-xs text-muted-foreground">Zatiaľ žiadna. Zmeň hodnotu v druhom tabe.</p>}
      </section>
    </section>
  )
}
