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
  "LinkStatesTable",
  "FontUnits",
  "PositionCards",
  "FloatCard",
  "FlexContainer",
  "FlexItems",
  "AutoFitCard",
  "MediaCard",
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
  "DomOverview",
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
  "CallbackModel",
  "CallbackFlow",
  "ChainPipeline",
  "PromiseCard",
  "PromiseCombinators",
  "LinkedCode",
  "FpsMeter",
  "FreezeDemo",
  "RuntimeMap",
  "ModelScene",
  "ModelSnippets",
  "FetchStage",
  "FetchTiming",
  "BlockingTimelines",
  "ServerEcho",
  "JsonViewer",
  "JsonXml",
  "JsonParseDemo",
  "RealRequest",
  "StorageScene",
  "StorageSnippets",
  "StorageInspector",
  "TabsDemo",
  "ReachDiagram",
  "LeakDemo",
  "HolderPath",
  "RetainedMeter",
  "CanvasScene",
  "CanvasStage",
  "CanvasPlayground",
  "SvgCanvasStage",
  "PointsBenchmark",
]

/** Čo `<Scene>` skladá vnútri, takže ho lekcia používa sprostredkovane. */
const SCENE_PARTS = ["StepPlayer", "CodePanel", "ChangeLog", "Explain"]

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
  RenderingScene: [...SCENE_PARTS, "PipelineView"],
  ThreeTreesScene: ["CodePanel", "ChangeLog", "Explain", "ThreeTreesView"],
  TraceScene: SCENE_PARTS,
  TraceSnippets: SCENE_PARTS,
  FreezeDemo: ["Explain"],
  PromiseCard: ["Explain"],
  PromiseCombinators: ["ChangeLog", "Explain"],
  LinkedCode: ["Explain"],
  ModelScene: SCENE_PARTS,
  ModelSnippets: SCENE_PARTS,
  StorageScene: [...SCENE_PARTS, "StorageInspector"],
  StorageSnippets: [...SCENE_PARTS, "StorageInspector"],
  TabsDemo: ["ChangeLog"],
  JsonXml: ["JsonViewer"],
  LeakDemo: ["HolderPath", "RetainedMeter", "ChangeLog", "Explain"],
  CanvasScene: [...SCENE_PARTS, "CanvasStage"],
  CanvasPlayground: ["CanvasStage", "CodePanel"],
}

/** Vizualizéry, ktoré zapína pohľad scény nad modelom. */
const MODEL_VIEWS = {
  fetch: ["FetchStage", "NetworkWire", "JsonViewer"],
  blocking: ["BlockingTimelines"],
  echo: ["ServerEcho", "NetworkWire"],
  chain: ["ChainPipeline"],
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

/** Polia scenára, ktorých hodnota vyberá vizualizéry. */
const BY_FIELD = [["overlay", OVERLAYS], ["lab", DOM_LABS], ["view", MODEL_VIEWS]]

/** Názov v scenári, ktorý zapína vizualizér. */
const BY_NAME = [
  ["memoryView", "MemoryDiagram"],
  ["scopeView", "ScopeDiagram"],
  ["lanesView", "LaneBoard"],
  ["callbacksView", "CallbackModel"],
  ["callbacksView", "CallbackFlow"],
  ["chainView", "ChainPipeline"],
  ["reachView", "ReachDiagram"],
  ["compareScenario", "SvgCanvasStage"],
]

/** Vizualizéry, ktoré zapínajú polia scenára. */
function addFromSource(path, used) {
  const source = readFileSync(path, "utf8")
  for (const [field, table] of BY_FIELD) {
    for (const [, name] of source.matchAll(new RegExp(`${field}:\\s*"([\\w-]+)"`, "g"))) {
      table[name]?.forEach((v) => used.add(v))
    }
  }
  for (const [marker, name] of BY_NAME) {
    if (new RegExp(`\\b${marker}\\b`).test(source)) used.add(name)
  }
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
