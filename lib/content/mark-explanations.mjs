/**
 * Rehype plugin lekcií: označí vysvetľujúci text atribútom `data-explanation`,
 * ktorý prepínač „Vysvetlenie“ skryje (ADR 0029). Autor lekcie nič nepíše.
 *
 * - Próza, HTML bloky bez komponentu a `Cheatsheet` sú vysvetlenie.
 * - Popis sekcie (odseky a zoznamy medzi nadpisom a prvou ukážkou) ostane.
 * - Nadpis je vysvetlenie, iba ak jeho sekcia nemá ukážku.
 * - Každý iný komponent je ukážka. Kvízy sa neoznačia, ale nadpis samy neudržia.
 */

const MARK = "data-explanation"
const NOTES = new Set(["Cheatsheet"])
const EXERCISES = new Set(["Quiz", "OrderQuiz", "PredictCard"])

const isJsx = (node) => node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement"
const isComponent = (node) => isJsx(node) && /^[A-Z]/.test(node.name ?? "")

/** Ukážka: komponent, alebo HTML blok, v ktorom nejaká je. `Term` je iba slovo v texte. */
function isDemo(node) {
  if (node.type === "mdxJsxTextElement") return false
  if (isComponent(node)) return !NOTES.has(node.name) && !EXERCISES.has(node.name)
  return (node.children ?? []).some(isDemo)
}

const isExercise = (node) => isComponent(node) && EXERCISES.has(node.name)

/** Úroveň nadpisu 1–6, inak 0. */
const levelOf = (node) => (node.type === "element" && Number(/^h([1-6])$/.exec(node.tagName)?.[1])) || 0

/** Sekcia nadpisu siaha po ďalší nadpis rovnakej alebo vyššej úrovne. */
function sectionHasDemo(nodes, index) {
  const level = levelOf(nodes[index])
  for (const node of nodes.slice(index + 1)) {
    const next = levelOf(node)
    if (next && next <= level) return false
    if (isDemo(node)) return true
  }
  return false
}

const DESCRIPTION = new Set(["p", "ul", "ol"])

/** Popis sekcie: text medzi nadpisom, ktorý ostane viditeľný, a jej prvou ukážkou. */
function isDescription(nodes, index) {
  if (nodes[index].type !== "element" || !DESCRIPTION.has(nodes[index].tagName)) return false
  for (let i = index - 1; i >= 0; i--) {
    if (levelOf(nodes[i])) return sectionHasDemo(nodes, i)
    if (isDemo(nodes[i])) return false
  }
  return false
}

/** Ťahák atribút neprepošle, preto dostane obal bez vlastného boxu. */
const wrap = (node) => ({
  type: "element",
  tagName: "div",
  properties: { [MARK]: "", className: ["contents"] },
  children: [node],
})

function mark(node) {
  if (isComponent(node)) return wrap(node)
  if (isJsx(node)) node.attributes.push({ type: "mdxJsxAttribute", name: MARK, value: "" })
  else node.properties = { ...node.properties, [MARK]: "" }
  return node
}

const isBlock = (node) => node.type === "element" || node.type === "mdxJsxFlowElement"

/** Plugin pre `rehypePlugins` v `next.config.ts`. */
export default function markExplanations() {
  return (tree) => {
    const nodes = tree.children
    tree.children = nodes.map((node, index) => {
      if (!isBlock(node) || isDemo(node) || isExercise(node)) return node
      if (levelOf(node) && sectionHasDemo(nodes, index)) return node
      if (isDescription(nodes, index)) return node
      return mark(node)
    })
  }
}
