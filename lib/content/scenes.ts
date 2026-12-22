/** Scény lekcie s krokmi a hashmi, z MDX a scenárov v `.steps.ts`. */

import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

import { formatStepHash } from "../step/hash"
import type { LoadModule } from "./check-lesson"
import { findTags, type MdxTag } from "./mdx-tags"
import { SCENE_TAGS } from "./scene-tags"

/** Jeden krok scény; `hash` otvorí lekciu priamo na ňom. */
export interface SceneStep {
  n: number
  title: string
  hash: string
}

/** Jedna scéna lekcie (pri záložkách jedna záložka). */
export interface SceneInfo {
  /** Id v hashi, napr. `a` alebo `a-polia`. */
  id: string
  title: string
  steps: SceneStep[]
}

interface ScenarioLike {
  steps: { title: string }[]
}

interface Snippet {
  id: string
  label: string
  scenario: ScenarioLike
}

const IMPORT = /^import\s+\{([^}]+)\}\s+from\s+["'](\.[^"']+)["']/gm

/** Hodnoty pomenovaných importov lekcie z jej lokálnych súborov. */
async function importsOf(path: string, source: string, load: LoadModule) {
  const scope: Record<string, unknown> = {}
  for (const [, names, from] of source.matchAll(IMPORT)) {
    const target = resolve(dirname(path), from)
    const file = [target, `${target}.ts`, `${target}.tsx`].find((f) => existsSync(f) && /\.tsx?$/.test(f))
    if (!file) continue
    const exports = await load(file)
    for (const name of names.split(",").map((n) => n.trim()).filter(Boolean)) {
      scope[name] = exports[name]
    }
  }
  return scope
}

/** Hodnota atribútu; dovolené je iba meno importu, text MDX sa nevyhodnocuje. */
function valueOf(expression: string, scope: Record<string, unknown>): unknown {
  const name = expression.trim()
  if (!Object.hasOwn(scope, name)) throw new Error(`atribút musí byť meno importu, nie „${name}“`)
  return scope[name]
}

function sceneInfo(id: string, title: string, scenario: ScenarioLike): SceneInfo {
  const steps = scenario.steps.map((step, i) => ({ n: i + 1, title: step.title, hash: formatStepHash(id, i) }))
  return { id, title, steps }
}

/** Scény jednej značky: samostatná scéna alebo jedna za každú záložku. */
function scenesOfTag(tag: MdxTag, scope: Record<string, unknown>): SceneInfo[] {
  const { id, title } = tag.strings
  if (tag.expressions.snippets) {
    const snippets = valueOf(tag.expressions.snippets, scope) as Snippet[]
    return snippets.map((s) => sceneInfo(`${id}-${s.id}`, `${title}: ${s.label}`, s.scenario))
  }
  const scenario = valueOf(tag.expressions.scenario, scope) as ScenarioLike
  return [sceneInfo(id, title, scenario)]
}

/** Vráti krokované scény lekcie v poradí stránky. */
export async function lessonScenes(path: string, load: LoadModule): Promise<SceneInfo[]> {
  const source = readFileSync(path, "utf8")
  const tags = findTags(source, SCENE_TAGS)
  if (!tags.length) return []
  const scope = await importsOf(path, source, load)
  return tags.flatMap((tag) => {
    try {
      return scenesOfTag(tag, scope)
    } catch (error) {
      throw new Error(`${path}: scéna „${tag.strings.id}“: ${(error as Error).message}`)
    }
  })
}
