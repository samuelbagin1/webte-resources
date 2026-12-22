/**
 * Nástroje WebMCP webu: navigácia a ovládanie lekcií. Zámerne neregistruje
 * všeobecné nástroje UI SDK (`snapshot`, `query`, `act`), lebo tie vracajú aj
 * text napísaný používateľom a vedia stlačiť každé tlačidlo (ADR 0019).
 */

import { createStepControl, type StepMove } from "./agent-steps"

/** Lekcia, ktorú vie agent otvoriť. */
export interface AgentLesson {
  /** `kapitola/lekcia`. */
  path: string
  title: string
  chapter: string
}

/** Stav jednej scény na otvorenej stránke. */
export interface AgentScene {
  /** Id scény z hashu `#krok-<id>-<n>`. */
  scene: string
  title: string
  step: number
  steps: number
  stepTitle: string
  language: string | null
  code: string
  explanation: string | null
  changes: string[] | null
  note?: string
}

/** Čo stránka poskytne nástrojom; DOM a router ostávajú v `components/`. */
export interface AgentHost {
  lessons: () => AgentLesson[]
  /** Otvorí lekciu zo zoznamu a počká, kým sa vykreslí. */
  openLesson: (path: string) => Promise<void>
  currentPath: () => string
  scenes: () => AgentScene[]
  /** Prepne kód; vráti `false`, ak stránka záložku Tailwind nemá. */
  setLanguage: (language: "css" | "tailwind") => boolean
}

/** Časť `document.modelContext`, ktorú web používa. */
export interface ModelContext {
  registerTool: (tool: AgentTool, options: { signal: AbortSignal }) => unknown
}

/** Nástroj v tvare WebMCP. */
export interface AgentTool {
  name: string
  description: string
  inputSchema: {
    type: "object"
    properties: Record<string, object>
    required: string[]
    additionalProperties: false
  }
  annotations: { readOnlyHint: boolean }
  execute: (input: unknown) => Promise<unknown>
}

type Input = Record<string, unknown>

interface Spec {
  name: string
  description: string
  properties?: Record<string, object>
  required?: string[]
  readOnly?: boolean
  run: (input: Input) => unknown
}

/** Odmietne neznáme a chýbajúce polia; schému prehliadač nemusí kontrolovať. */
function checkInput(spec: Spec, input: unknown): Input {
  const data = input ?? {}
  if (typeof data !== "object" || Array.isArray(data)) throw new Error("Vstup musí byť objekt.")
  const known = Object.keys(spec.properties ?? {})
  const unknown = Object.keys(data as Input).filter((key) => !known.includes(key))
  if (unknown.length) throw new Error(`Neznáme polia: ${unknown.join(", ")}.`)
  const missing = (spec.required ?? []).filter((key) => (data as Input)[key] === undefined)
  if (missing.length) throw new Error(`Chýbajú polia: ${missing.join(", ")}.`)
  return data as Input
}

function toTool(spec: Spec): AgentTool {
  return {
    name: spec.name,
    description: spec.description,
    inputSchema: {
      type: "object",
      properties: spec.properties ?? {},
      required: spec.required ?? [],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: !!spec.readOnly },
    // Vyhodená chyba príde agentovi bez textu, preto sa vracia ako výsledok.
    execute: async (input) => {
      try {
        return await spec.run(checkInput(spec, input))
      } catch (error) {
        return { error: (error as Error).message }
      }
    },
  }
}

/** Scéna podľa id, bez id prvá na stránke. */
function pickScene(host: AgentHost, id: unknown): AgentScene {
  const scenes = host.scenes()
  if (!scenes.length) throw new Error("Na stránke nie je scéna s krokmi.")
  const found = id === undefined ? scenes[0] : scenes.find((s) => s.scene === id)
  if (found) return found
  throw new Error(`Scéna neexistuje. Scény na stránke: ${scenes.map((s) => s.scene).join(", ")}.`)
}

const readPage = (host: AgentHost) => ({ path: host.currentPath(), scenes: host.scenes() })

function lessonSpecs(host: AgentHost): Spec[] {
  return [
    {
      name: "list_lessons",
      description: "Vráti zoznam lekcií webu: path, názov a kapitolu.",
      readOnly: true,
      run: () => ({ lessons: host.lessons() }),
    },
    {
      name: "open_lesson",
      description: "Otvorí lekciu podľa path zo zoznamu list_lessons, napríklad css/box-model.",
      properties: { path: { type: "string" } },
      required: ["path"],
      run: async ({ path }) => {
        const wanted = String(path).replace(/^\/+|\/+$/g, "")
        if (!host.lessons().some((l) => l.path === wanted)) {
          throw new Error("Takú lekciu web nemá. Použi path z list_lessons.")
        }
        await host.openLesson(wanted)
        return readPage(host)
      },
    },
    {
      name: "read_step",
      description:
        "Vráti scény otvorenej lekcie: id scény, číslo a názov kroku, kód platný v kroku, zmeny a vysvetlenie.",
      readOnly: true,
      run: () => readPage(host),
    },
    {
      name: "set_code_language",
      description: "Prepne kód v scénach, ktoré majú obe záložky, medzi CSS a Tailwind.",
      properties: { language: { type: "string", enum: ["css", "tailwind"] } },
      required: ["language"],
      run: ({ language }) => {
        if (language !== "css" && language !== "tailwind") throw new Error("language je css alebo tailwind.")
        if (!host.setLanguage(language)) throw new Error("Táto stránka nemá kód v Tailwind.")
        return { language }
      },
    },
  ]
}

const SCENE = { type: "string", description: "Id scény z read_step; bez neho prvá scéna stránky." }

function stepSpecs(host: AgentHost, move: (scene: AgentScene, move: StepMove) => Promise<void>): Spec[] {
  const run = async (id: unknown, to: StepMove) => {
    const scene = pickScene(host, id)
    await move(scene, to)
    return pickScene(host, scene.scene)
  }
  const relative = (name: string, description: string, direction: "next" | "prev"): Spec => ({
    name,
    description,
    properties: { scene: SCENE },
    run: ({ scene }) => run(scene, direction),
  })
  return [
    relative("next_step", "Posunie scénu na ďalší krok a vráti jej stav.", "next"),
    relative("previous_step", "Vráti scénu na predchádzajúci krok a vráti jej stav.", "prev"),
    {
      name: "go_to_step",
      description: "Skočí v scéne na krok s daným číslom (od 1) a vráti jej stav.",
      properties: { scene: SCENE, step: { type: "integer", minimum: 1 } },
      required: ["step"],
      run: ({ scene, step }) => {
        const target = pickScene(host, scene)
        if (!Number.isInteger(step) || (step as number) < 1 || (step as number) > target.steps) {
          throw new Error(`step je celé číslo od 1 do ${target.steps}.`)
        }
        return run(target.scene, step as number)
      },
    },
  ]
}

/** Zostaví všetky nástroje nad stránkou. */
export function lessonTools(host: AgentHost): AgentTool[] {
  const move = createStepControl()
  return [...lessonSpecs(host), ...stepSpecs(host, move)].map(toTool)
}

/** Zaregistruje nástroje v prehliadači; vráti funkciu, ktorá ich odregistruje. */
export function registerLessonTools(context: ModelContext, host: AgentHost): () => void {
  const controller = new AbortController()
  for (const tool of lessonTools(host)) {
    // Odmietnutá registrácia (napr. NotAllowedError) nesmie zhodiť stránku.
    void Promise.resolve(context.registerTool(tool, { signal: controller.signal })).catch(() => {})
  }
  return () => controller.abort()
}
