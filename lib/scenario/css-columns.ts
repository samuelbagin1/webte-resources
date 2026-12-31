/** Kód CSS scény v dvoch stĺpcoch: HTML s CSS (interné alebo externé) a HTML s Tailwindom. */

import type { CodeVersions } from "@/lib/code/line-marks"

import { hasTailwindForm, optionOf } from "@/lib/edit/controls"

import { selectorForLine } from "./css-lines"
import { ScenarioError } from "./errors"
import { elementLinePaths } from "./html-lines"
import type { Control, CssScenario } from "./types"

/** Kde je CSS zapísané: v značke `<style>`, alebo vo vlastnom súbore. */
export type CssAttach = "internal" | "external"

/** Jeden blok kódu. `selectors[i]` vyberie v náhľade prvky, ku ktorým patrí riadok `i`. */
export type ColumnBlock = {
  id: "html" | "css" | "tailwind"
  label: string
  code: CodeVersions
  selectors: (string | null)[]
}

/** Bloky ľavého stĺpca podľa pripojenia CSS a blok pravého stĺpca (`null`, ak scenár nemá triedy `tw`). */
export type CssColumns = Record<CssAttach, ColumnBlock[]> & { tailwind: ColumnBlock | null }

const STYLE_HEAD = ["<head>", "  <style>"]
const LINK_HEAD = ["<head>", '  <link rel="stylesheet" href="styly.css">', "</head>", "<body>"]

/** Kde v ľavom stĺpci začínajú riadky CSS: blok a číslo riadku. */
export const RULES_AT: Record<CssAttach, { tab: "html" | "css"; offset: number }> = {
  internal: { tab: "html", offset: STYLE_HEAD.length },
  external: { tab: "css", offset: 0 },
}

type Part = Pick<ColumnBlock, "code" | "selectors">

/** Riadky mimo krokov: `-1` znamená, že nikdy nie sú nové a klik na ne neskočí. */
function still(lines: string[]): Part {
  return { code: { lines, introducedAt: lines.map(() => -1) }, selectors: lines.map(() => null) }
}

/** Riadky prvého kroku, ktoré v ňom nepribudli (kostra HTML), prestanú byť nové. */
function settled(code: CodeVersions, isNew: (line: string) => boolean = () => false): CodeVersions {
  const introducedAt = code.introducedAt.map((step, i) =>
    step === 0 && !isNew(code.lines[i].trim()) ? -1 : step
  )
  return { ...code, introducedAt }
}

function indented({ code, selectors }: Part, by: string): Part {
  const shift = (line: string) => (line ? by + line : line)
  return {
    code: {
      ...code,
      lines: code.lines.map(shift),
      previous: code.previous?.map((all) => all.map((v) => ({ ...v, text: shift(v.text) }))),
    },
    selectors,
  }
}

/** Spojí časti pod seba; čísla zvýraznených riadkov posunie. */
function joined(parts: Part[], steps: number): Part {
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((sum, p) => sum + p.code.lines.length, 0))
  const each = <T>(pick: (code: CodeVersions) => T[] | undefined, empty: T) =>
    parts.flatMap(({ code }) => pick(code) ?? code.lines.map(() => empty))
  return {
    code: {
      lines: parts.flatMap((p) => p.code.lines),
      introducedAt: parts.flatMap((p) => p.code.introducedAt),
      changedAt: each((c) => c.changedAt, []),
      previous: each((c) => c.previous, []),
      removedAt: each((c) => c.removedAt, null),
      focusAt: Array.from({ length: steps }, (_, n) =>
        parts.flatMap((p, i) => (p.code.focusAt?.[n] ?? []).map((line) => line + offsets[i]))
      ),
    },
    selectors: parts.flatMap((p) => p.selectors),
  }
}

/** Kód s úpravami používateľa; bez neho sa ukáže kód scenára. */
export type LiveCode = Pick<CssScenario["code"], "css" | "tailwind">

/** Každá hodnota ovládača musí mať triedu, inak by sa stĺpce rozišli. */
const inBothColumns = (control: Control) =>
  control.type === "slider" ? hasTailwindForm(control) : control.options.every((o) => !!optionOf(o).tw)

function check(scenario: CssScenario, live?: LiveCode): void {
  const { controls, numbers, switches, counters, toggles } = scenario
  if (toggles || [numbers, switches, counters, live ? [] : controls].some((all) => all.length)) {
    throw new ScenarioError("columns: dva stĺpce vedia ukázať iba úpravy cez ovládače ihriska.")
  }
  if (scenario.hasTailwind && !controls.every(inBothColumns)) {
    throw new ScenarioError("columns: každá hodnota ovládača potrebuje triedu tw.")
  }
  if (scenario.code.html.lines.some((line) => line.includes("<body"))) {
    throw new ScenarioError("columns: dokument okolo html doplní scéna, vynechaj frame.")
  }
}

/** Zloží oba stĺpce; pri scenári, ktorý ich nevie ukázať, vyhodí `ScenarioError`. */
export function cssColumns(scenario: CssScenario, live?: LiveCode): CssColumns {
  check(scenario, live)
  const { steps, tw } = scenario
  const code = { ...scenario.code, ...live }
  const css: Part = {
    code: code.css,
    selectors: code.css.lines.map((_, i) => selectorForLine(code.css.lines, i)),
  }
  const html: Part = { code: settled(code.html), selectors: elementLinePaths(code.html.lines) }
  const body = indented(html, "  ")
  const classes = new Set(tw.flatMap((entry) => entry.classes))
  const join = (parts: Part[]) => joined(parts, steps.length)
  return {
    internal: [
      {
        id: "html",
        label: "HTML s CSS",
        ...join([
          still(STYLE_HEAD),
          indented(css, "    "),
          still(["  </style>", "</head>", "<body>"]),
          body,
          still(["</body>"]),
        ]),
      },
    ],
    external: [
      { id: "css", label: "styly.css", ...css },
      { id: "html", label: "index.html", ...join([still(LINK_HEAD), body, still(["</body>"])]) },
    ],
    tailwind: scenario.hasTailwind ? {
      id: "tailwind",
      label: "HTML s Tailwindom",
      code: settled(code.tailwind, (line) => classes.has(line)),
      selectors: elementLinePaths(code.tailwind.lines),
    } : null,
  }
}
