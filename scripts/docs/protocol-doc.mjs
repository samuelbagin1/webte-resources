// Generuje docs/sandbox-protokol.md zo zod/mini schém v lib/sandbox/protocol.ts (introspekcia, nič sa nepíše ručne).
import { readFileSync } from "node:fs"

import * as z from "zod/mini"

import { loadTs } from "./load-ts.mjs"

const SOURCE = "lib/sandbox/protocol.ts"

/** Ukážkové hodnoty podľa mena poľa; všetky príklady sa overujú schémou, takže nemôžu zastarať. */
const SAMPLES = {
  id: "r1",
  html: "<p class=\"karta\">Ahoj</p>",
  css: ".karta { width: 240px; }",
  selector: ".karta",
  prop: "width",
  before: "200px",
  after: "240px",
  path: "body > p:nth-child(1)",
  props: "width",
  message: "Neplatný selektor",
}

const def = (schema) => schema._zod.def

/** Čitateľný typ schémy; pomenované schémy (`watchSchema`) sa nahradia názvom typu. */
function typeText(schema, names) {
  if (names.has(schema)) return names.get(schema)
  const d = def(schema)
  switch (d.type) {
    case "optional":
      return typeText(d.innerType, names)
    case "array":
      return `${typeText(d.element, names)}[]`
    case "record":
      return `Record<${typeText(d.keyType, names)}, ${typeText(d.valueType, names)}>`
    case "enum":
      return Object.values(d.entries).map((v) => `"${v}"`).join(" | ")
    case "literal":
      return d.values.map((v) => JSON.stringify(v)).join(" | ")
    case "object":
      return "object"
    case "union":
      return d.options.map((o) => typeText(o, names)).join(" | ")
    case "nullable":
      return `${typeText(d.innerType, names)} | null`
    default:
      return d.type
  }
}

/** Zvislá čiara v type by rozbila riadok Markdown tabuľky. */
const cell = (text) => text.replaceAll("|", "\\|")

/** Ukážkové hodnoty podľa typu schémy; `key` je meno poľa. */
const SAMPLERS = {
  optional: (d, key) => sample(d.innerType, key),
  string: (_d, key) => SAMPLES[key] ?? "…",
  number: (_d, key) => (key === "ms" ? 600 : 1),
  boolean: () => true,
  literal: (d) => d.values[0],
  enum: (d) => Object.values(d.entries)[0],
  array: (d, key) => (key === "paths" ? [SAMPLES.path] : [sample(d.element, key)]),
  record: (d, key) => {
    if (key === "attrs" && def(d.valueType).type === "string") return { id: "uzol" }
    if (key === "values") return { uzol: sample(d.valueType) }
    if (key === "attrs" || key === "fromAttrs") return { [SAMPLES.path]: { style: "color: green" } }
    if (key === "styles") return { display: "flex" }
    return { [SAMPLES.selector]: "w-60 p-4" }
  },
  union: (d, key) => sample(d.options[0], key),
  nullable: (d, key) => sample(d.innerType, key),
  object: (d) => Object.fromEntries(Object.entries(d.shape).map(([k, v]) => [k, sample(v, k)])),
}

/** Ukážková hodnota pre schému (pri poli podľa jeho mena). */
function sample(schema, key) {
  const d = def(schema)
  const make = SAMPLERS[d.type]
  if (!make) throw new Error(`Neznámy typ schémy: ${d.type}`)
  return make(d, key)
}

/** Komentáre `/** … *​/` pred poľami a správami, nájdené v zdrojovom texte. */
function docComments(source) {
  const comments = new Map()
  const re = /\/\*\*\s*((?:(?!\*\/)[\s\S])*?)\s*\*\/\s*\n\s*(?:z\.object\(\{\s*type: z\.literal\("([\w-]+)"\)|(\w+): )/g
  let m
  while ((m = re.exec(source))) {
    const text = m[1].replace(/\s*\n\s*\*?\s*/g, " ").trim()
    comments.set(m[2] ?? `field:${m[3]}`, text)
  }
  return comments
}

function fieldRows(shape, names, comments) {
  return Object.entries(shape)
    .filter(([key]) => key !== "type")
    .map(([key, schema]) => {
      const optional = def(schema).type === "optional" ? "nie" : "áno"
      const note = comments.get(`field:${key}`) ?? ""
      return `| \`${key}\` | \`${cell(typeText(schema, names))}\` | ${optional} | ${note} |`
    })
}

function messageSection(schema, names, comments) {
  const shape = def(schema).shape
  const type = def(shape.type).values[0]
  const example = sample(schema)
  const check = z.safeParse(schema, example)
  if (!check.success) {
    throw new Error(`Príklad správy "${type}" nesedí so schémou: ${check.error.message}`)
  }
  const rows = fieldRows(shape, names, comments)
  const lines = [`### \`${type}\``, ""]
  if (comments.get(type)) lines.push(comments.get(type), "")
  if (rows.length) {
    lines.push("| Pole | Typ | Povinné | Poznámka |", "|---|---|---|---|", ...rows, "")
  } else lines.push("Bez ďalších polí.", "")
  lines.push("```json", JSON.stringify(example, null, 2), "```", "")
  return lines
}

function namedTypeSection(name, schema, names) {
  const rows = Object.entries(def(schema).shape ?? {}).map(
    ([key, s]) => `| \`${key}\` | \`${cell(typeText(s, names))}\` |`
  )
  if (!rows.length) return []
  return [`### \`${names.get(schema)}\``, "", "| Pole | Typ |", "|---|---|", ...rows, ""]
}

/** Vráti obsah `docs/sandbox-protokol.md`. */
export async function buildProtocolDoc() {
  const proto = await loadTs(SOURCE)
  const source = readFileSync(SOURCE, "utf8")
  const comments = docComments(source)

  const names = new Map()
  for (const [exportName, value] of Object.entries(proto)) {
    if (!exportName.endsWith("Schema") || value === proto.requestSchema || value === proto.replySchema) continue
    const base = exportName.slice(0, -"Schema".length)
    names.set(value, base[0].toUpperCase() + base.slice(1))
  }
  const shared = [...names].filter(([s]) => def(s).type === "object")

  const lines = [
    "# Protokol sandboxu",
    "",
    "<!-- Generované: neupravuj ručne. Zdroj je lib/sandbox/protocol.ts. -->",
    "> Generované — neupravuj ručne, spusti `npm run docs`.",
    "",
    "Náhľad v lekciách beží v iframe a s rodičovskou stránkou sa dorozumieva správami (`postMessage`). Správy validujú schémy zod v `lib/sandbox/protocol.ts`; tento súbor sa z nich generuje, takže nemôže zaostať za kódom.",
    "",
    "Každá požiadavka rodiča nesie `id`. Iframe odpovedá správou `result`, `changes` alebo `error` s tým istým `id`. Správy `ready`, `click`, `size`, `scroll` a `mutation` posiela iframe sám.",
    "",
    "## Rodič → iframe (požiadavky)",
    "",
  ]
  for (const opt of def(proto.requestSchema).options) lines.push(...messageSection(opt, names, comments))
  lines.push("## Iframe → rodič (odpovede a udalosti)", "")
  for (const opt of def(proto.replySchema).options) lines.push(...messageSection(opt, names, comments))
  lines.push("## Spoločné typy", "")
  for (const [schema] of shared) lines.push(...namedTypeSection(names.get(schema), schema, names))
  lines.push(
    "## Súvisiace",
    "",
    "- [Zdrojový kód protokolu](../lib/sandbox/protocol.ts)",
    "- [Testovanie](testovanie.md)",
    ""
  )
  return lines.join("\n")
}
