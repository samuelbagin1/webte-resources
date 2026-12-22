// Generuje sekciu „Použitie v lekciách“ pre docs/vizualizery.md: ktoré lekcie používajú ktorý vizualizér.
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

import { loadTs } from "./load-ts.mjs"

/** Značka sekcie v docs/vizualizery.md, ktorú skript prepisuje. */
export const BEGIN = "<!-- BEGIN:generated-usage -->"
export const END = "<!-- END:generated-usage -->"

/** Vizualizéry, ktoré sa sledujú, v poradí zobrazenia. */
export const VISUALIZERS = [
  "Scene",
  "StepPlayer",
  "CodePanel",
  "ChangeLog",
  "Explain",
  "Predict",
  "NthRuler",
  "NthBadges",
  "NthPlayground",
  "BoxOverlay",
  "SelectorLens",
  "SpecificityBoard",
  "AxisOverlay",
  "PropertyControls",
  "Playground",
  "Timeline",
  "Quiz",
  "Cheatsheet",
  "RuleAnatomy",
  "FileTabs",
  "GeneratedCss",
  "SelectorGolf",
  "SpecificityCalculator",
  "WhichWins",
  "LinkStates",
  "HtmlScene",
  "HtmlBuilder",
  "TagAtlas",
  "ElementTree",
  "PredictCard",
  "NetworkScene",
  "WebLayers",
  "NetworkWire",
  "WaterfallView",
  "DomScene",
  "DomTree",
  "DomResults",
  "LayerStack",
  "EventPath",
  "EventObject",
  "DomConsole",
  "OrderQuiz",
  "RenderingScene",
  "ThreeTreesScene",
  "PipelineView",
  "ThreeTreesView",
  "ReaderPreview",
  "TraceScene",
  "TraceSnippets",
  "MemoryDiagram",
  "ScopeDiagram",
  "LaneBoard",
  "ChainPipeline",
  "PromiseCard",
  "PromiseCombinators",
  "LinkedCode",
  "FpsMeter",
  "FreezeDemo",
  "RuntimeMap",
]

/** Čo `<Scene>` skladá vnútri, takže ho lekcia používa sprostredkovane. */
const SCENE_PARTS = ["StepPlayer", "CodePanel", "ChangeLog", "Explain", "Predict"]

/** Vizualizéry, ktoré značka používa sprostredkovane. */
const PARTS = {
  Scene: SCENE_PARTS,
  Playground: ["CodePanel"],
  Timeline: ["Playground", "CodePanel"],
  HtmlScene: SCENE_PARTS,
  DomScene: [...SCENE_PARTS, "DomTree", "DomResults"],
  HtmlBuilder: ["CodePanel"],
  TagAtlas: ["ChangeLog"],
  PredictCard: ["Predict"],
  NetworkScene: [...SCENE_PARTS, "NetworkWire", "WaterfallView"],
  WebLayers: ["CodePanel", "ChangeLog"],
  RenderingScene: [...SCENE_PARTS, "PipelineView", "ReaderPreview"],
  ThreeTreesScene: ["CodePanel", "ChangeLog", "Explain", "ThreeTreesView"],
  TraceScene: SCENE_PARTS,
  TraceSnippets: [...SCENE_PARTS, "OrderQuiz"],
  FreezeDemo: ["FpsMeter", "ChangeLog", "Explain"],
  PromiseCard: ["ChangeLog", "Explain"],
  PromiseCombinators: ["ChangeLog", "Explain"],
  LinkedCode: ["Explain"],
}

/** Čo zapína `overlay` v scenári. */
const OVERLAYS = {
  nth: ["NthRuler", "NthBadges"],
  box: ["BoxOverlay"],
  selector: ["SelectorLens"],
  specificity: ["SpecificityBoard"],
  flex: ["AxisOverlay"],
  grid: ["AxisOverlay"],
}

const DOM_LABS = {
  prototype: ["LayerStack"],
  events: ["EventPath", "EventObject"],
  console: ["DomConsole"],
}

/** Vizualizéry, ktoré zapínajú polia scenára. */
function addFromSource(path, used) {
  const source = readFileSync(path, "utf8")
  for (const [, name] of source.matchAll(/overlay:\s*"([\w-]+)"/g)) {
    OVERLAYS[name]?.forEach((v) => used.add(v))
  }
  for (const [, name] of source.matchAll(/lab:\s*"([\w-]+)"/g)) {
    DOM_LABS[name]?.forEach((v) => used.add(v))
  }
  if (/\bmemoryView\b/.test(source)) used.add("MemoryDiagram")
  if (/\bscopeView\b/.test(source)) used.add("ScopeDiagram")
  if (/\blanesView\b/.test(source)) used.add("LaneBoard")
  if (/\bchainView\b/.test(source)) used.add("ChainPipeline")
  if (/\bcontrols:/.test(source)) used.add("PropertyControls")
}

/** Zistí vizualizéry v jednej lekcii z MDX (značky) a z `.steps.ts` (hodnoty `overlay`). */
export function scanLesson(dir, file) {
  const used = new Set()
  const mdx = readFileSync(join(dir, file), "utf8")
  for (const [, tag] of mdx.matchAll(/<([A-Z][A-Za-z]+)[\s/>]/g)) {
    if (VISUALIZERS.includes(tag)) used.add(tag)
    for (const part of PARTS[tag] ?? []) used.add(part)
  }
  // Scenáre lekcie: `NN-slug.steps.ts` a ďalšie `NN-slug.*.ts`.
  const prefix = file.replace(/mdx$/, "")
  for (const name of readdirSync(dir)) {
    if (name.startsWith(prefix) && name.endsWith(".ts")) addFromSource(join(dir, name), used)
  }
  return used
}

/** Vráti Markdown sekcie (bez značiek). */
export async function buildUsageSection() {
  ;(process.env).NODE_ENV = "production" // bez konceptov, rovnako ako build
  const { listLessons } = await loadTs("lib/content/index.ts")
  const usage = new Map(VISUALIZERS.map((v) => [v, []]))
  for (const lesson of listLessons()) {
    const used = scanLesson(join(process.cwd(), "content", lesson.dir), lesson.file)
    for (const v of used) {
      usage.get(v).push(`[${lesson.title}](/${lesson.chapterSlug}/${lesson.slug}/) (\`content/${lesson.dir}/${lesson.file}\`)`)
    }
  }
  const lines = ["## Použitie v lekciách", "", "Generované z `content/` príkazom `npm run docs`; neupravuj ručne.", ""]
  for (const [name, lessons] of usage) {
    lines.push(`- **${name}**: ${lessons.length ? lessons.join(", ") : "zatiaľ žiadna lekcia"}`)
  }
  return lines.join("\n")
}

/** Vloží `section` medzi značky v `text`; vyhodí chybu, ak značky chýbajú. */
export function injectUsage(text, section) {
  const start = text.indexOf(BEGIN)
  const end = text.indexOf(END)
  if (start < 0 || end < start) {
    throw new Error(`docs/vizualizery.md: chýbajú značky ${BEGIN} a ${END}`)
  }
  return `${text.slice(0, start + BEGIN.length)}\n${section}\n${text.slice(end)}`
}
