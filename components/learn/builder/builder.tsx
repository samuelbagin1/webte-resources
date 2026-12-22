"use client"

import { Button } from "@/components/ui/button"
import { ROOT } from "@/lib/html/builder"
import { toHtml } from "@/lib/html/serialize"

import { CodePanel } from "../code-panel/code-panel"
import { InlineText } from "../inline-text"
import { useDebounced } from "../use-debounced"
import { List } from "./block"
import { Challenge } from "./challenge"
import { Palette } from "./palette"
import { Canvas } from "./parts"
import { useBlockFocus } from "./use-block-focus"
import { useBuilder } from "./use-builder"

function codeOf(html: string) {
  const lines = html.split("\n")
  return {
    lines,
    introducedAt: lines.map(() => 0),
    changedAt: lines.map(() => []),
  }
}

/** Zoznam všetkých problémov; čítačom sa ohlási po ustálení. */
function Summary({ builder }: { builder: ReturnType<typeof useBuilder> }) {
  const { issues, nameOf } = builder
  const spoken = useDebounced(
    issues.map((i) => `${nameOf(i.id)}: ${i.message}`).join(" "),
    600
  )
  return (
    <section
      aria-label="Kontrola pravidiel"
      className="rounded-xl border bg-card p-3 text-sm"
    >
      <h3 className="text-xs font-medium text-muted-foreground">
        Kontrola pravidiel
      </h3>
      {issues.length === 0 ? (
        <p>Bez porušených pravidiel.</p>
      ) : (
        <ul className="list-disc pl-5">
          {issues.map((i) => (
            <li key={`${i.id}-${i.message}`}>
              <strong>{nameOf(i.id)}: </strong>
              <InlineText text={i.message} />
            </li>
          ))}
        </ul>
      )}
      <p aria-live="polite" className="sr-only">
        {spoken.replaceAll("`", "")}
      </p>
    </section>
  )
}

/** Props stavebnice (MDX: `<HtmlBuilder challenge={ciel} />`). */
export type HtmlBuilderProps = {
  /** HTML cieľovej stránky pre výzvu; bez neho sa výzva neukáže. */
  challenge?: string
}

/**
 * Stavebnica stránky: bloky z palety sa vnárajú a preusporadúvajú ťahaním,
 * klávesnicou alebo tlačidlami; kód a kontrola pravidiel vznikajú naživo.
 */
export function HtmlBuilder({ challenge }: HtmlBuilderProps) {
  const state = useBuilder()
  const { root, focus } = useBlockFocus()
  const builder = { ...state, focus }
  return (
    <div ref={root} data-slot="builder" className="my-6 flex flex-col gap-3">
      <Canvas.Root
        lists={builder.lists}
        order={builder.order}
        accepts={builder.accepts}
        nameOf={builder.nameOf}
        onMove={builder.move}
      >
        {({ lists }: { lists: Record<string, string[]> }) => (
          <div className="flex flex-col gap-3">
            <Palette builder={builder} lists={lists} />
            <div className="grid gap-3 md:grid-cols-2">
              <div className="order-2 min-w-0 md:order-1">
                <CodePanel
                  tabs={[{ id: "html", code: codeOf(toHtml(builder.blocks)) }]}
                  label="Kód postavenej stránky"
                />
              </div>
              <section
                aria-label="Plátno"
                className="order-1 flex min-w-0 flex-col gap-2 rounded-xl border p-2 md:order-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-mono text-xs">&lt;body&gt;</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={builder.clear}
                  >
                    Začať odznova
                  </Button>
                </div>
                <List id={ROOT} builder={builder} lists={lists} />
              </section>
            </div>
          </div>
        )}
      </Canvas.Root>
      <p aria-live="polite" className="sr-only">
        {builder.status}
      </p>
      <Summary builder={builder} />
      {challenge && (
        <Challenge
          target={challenge}
          blocks={builder.blocks}
          issues={builder.issues}
        />
      )}
    </div>
  )
}
