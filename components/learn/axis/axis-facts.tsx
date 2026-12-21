import { flexFacts, gridFacts, type FlexFacts } from "@/lib/css/layout"

import type { AxisOverlayProps } from "./axis-overlay"

/** Props textovej podoby `AxisOverlay`. */
export type AxisFactsProps = AxisOverlayProps & {
  /** Selektor kontajnera. */
  selector: string
  /** Popisy detí v poradí HTML, napr. `a „Úvod“`. */
  labels: readonly string[]
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="col-span-2 grid grid-cols-subgrid">
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="font-mono tabular-nums">{children}</dd>
    </div>
  )
}

function direction({ horizontal, reverse }: FlexFacts) {
  const main = horizontal
    ? reverse
      ? "sprava doľava"
      : "zľava doprava"
    : reverse
      ? "zdola nahor"
      : "zhora nadol"
  return { main, cross: horizontal ? "zvislá" : "vodorovná" }
}

function FlexRows({ container, items, labels }: AxisFactsProps) {
  const facts = flexFacts(container, items)
  const { main, cross } = direction(facts)
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3">
        <Row term="hlavná os">{main}</Row>
        <Row term="priečna os">{cross}</Row>
        <Row term="gap">{facts.gap} px</Row>
        {facts.lines.map((line, i) => (
          <Row
            key={i}
            term={
              facts.lines.length > 1 ? `riadok ${i + 1}` : "poradie položiek"
            }
          >
            {line.items.map((n) => n + 1).join(", ")}; voľné miesto {line.free}{" "}
            px
          </Row>
        ))}
      </dl>
      <table className="w-full text-left">
        <thead>
          <tr className="text-muted-foreground">
            {["položka", "grow", "shrink", "basis", "order", "rozmer"].map(
              (h) => (
                <th key={h} scope="col" className="pr-2 font-normal">
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody className="font-mono tabular-nums">
          {items.map((item, i) => (
            <tr key={i}>
              <th scope="row" className="pr-2 font-[inherit]">
                {i + 1}. {labels[i]}
              </th>
              {["flex-grow", "flex-shrink", "flex-basis", "order"].map((p) => (
                <td key={p} className="pr-2">
                  {item.styles?.[p]}
                </td>
              ))}
              <td>
                {Math.round(facts.horizontal ? item.rect.w : item.rect.h)} px
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function GridRows({ container }: AxisFactsProps) {
  const { columns, rows, areas } = gridFacts(container)
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-3">
      <Row term="stĺpce">{columns.join(" | ")} px</Row>
      <Row term="riadky">{rows.join(" | ")} px</Row>
      <Row term="medzery">
        {container.styles?.["column-gap"]} / {container.styles?.["row-gap"]}
      </Row>
      {areas.length > 0 && (
        <Row term="oblasti">{areas.map((a) => a.name).join(", ")}</Row>
      )}
    </dl>
  )
}

/** Čísla k `AxisOverlay`: osi, poradie, voľné miesto, `flex`, stopy a oblasti. */
export function AxisFacts(props: AxisFactsProps) {
  const { mode, container, selector } = props
  const display = container.styles?.display ?? ""
  const active = display.replace("inline-", "") === mode
  const Rows = mode === "flex" ? FlexRows : GridRows
  return (
    <section
      aria-label={mode === "flex" ? "Osi flexboxu" : "Mriežka"}
      // Na úzkom displeji sa tabuľka posúva, preto musí prijať fokus.
      tabIndex={0}
      className="flex flex-col gap-2 overflow-x-auto rounded-xl border bg-card p-3 text-xs text-card-foreground"
    >
      <h3 className="font-medium text-muted-foreground">
        {mode === "flex" ? "Flexbox" : "Grid"}{" "}
        <code className="font-mono text-foreground">{selector}</code>
      </h3>
      {active ? (
        <Rows {...props} />
      ) : (
        <p className="text-sm">
          <code className="font-mono">{selector}</code> nie je {mode} kontajner
          (<code className="font-mono">display: {display}</code>).
        </p>
      )}
    </section>
  )
}
