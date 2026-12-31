/** Malý strom z HTML zdroja aj s textom z odsadenia a pohyb po ňom ako v `Node` a `Element`. */

/** Uzol stromu; `from` a `to` ohraničujú jeho zápis v zdroji. */
export type WalkNode = {
  id: string
  kind: "element" | "text"
  /** `nodeName`, napríklad `P` alebo `#text`. */
  name: string
  /** `nodeValue`; prvok má vždy `null`. */
  value: string | null
  parent: string | null
  children: string[]
  from: number
  to: number
}

/** Vlastnosti, ktoré prechádzajú všetky uzly. */
export const NODE_MOVES = [
  "parentNode",
  "firstChild",
  "lastChild",
  "previousSibling",
  "nextSibling",
] as const

/** Vlastnosti, ktoré prechádzajú iba prvky. */
export const ELEMENT_MOVES = [
  "parentElement",
  "firstElementChild",
  "lastElementChild",
  "previousElementSibling",
  "nextElementSibling",
] as const

/** Navigačná vlastnosť. */
export type WalkMove =
  (typeof NODE_MOVES)[number] | (typeof ELEMENT_MOVES)[number]

const TOKEN = /<\/[a-z]+>|<([a-z]+)>|[^<]+/g

/** Uzly v poradí zdroja, prvý je koreň. Značky nemajú atribúty a každá je uzavretá. */
export function walkTree(source: string): WalkNode[] {
  const nodes: WalkNode[] = []
  const open: WalkNode[] = []
  for (const { 0: text, 1: tag, index } of source.matchAll(TOKEN)) {
    const to = index + text.length
    if (text.startsWith("</")) {
      open.pop()!.to = to
      continue
    }
    const parent = open.at(-1)
    const node: WalkNode = {
      id: `n${nodes.length}`,
      kind: tag ? "element" : "text",
      name: tag ? tag.toUpperCase() : "#text",
      value: tag ? null : text,
      parent: parent?.id ?? null,
      children: [],
      from: index,
      to,
    }
    parent?.children.push(node.id)
    nodes.push(node)
    if (tag) open.push(node)
  }
  return nodes
}

const find = (nodes: readonly WalkNode[], id: string | null) =>
  nodes.find((node) => node.id === id)

/** Text iba z medzier a koncov riadkov. */
export const isBlank = (node: WalkNode) =>
  node.kind === "text" && !node.value!.trim()

/** Označenie uzla v grafe: `<p>`, `"text"`, odsadenie ako `"↵"`. */
export function walkLabel(node: WalkNode): string {
  if (node.kind === "element") return `<${node.name.toLowerCase()}>`
  return isBlank(node) ? '"↵"' : `"${node.value}"`
}

/** Súrodenci pred uzlom alebo za ním, najbližší prvý. */
function siblings(
  nodes: readonly WalkNode[],
  { id, parent }: WalkNode,
  after: boolean
): string[] {
  const all = find(nodes, parent)?.children ?? [id]
  const at = all.indexOf(id)
  return after ? all.slice(at + 1) : all.slice(0, at).reverse()
}

/** Uzol, ktorý vlastnosť vráti; `null`, ak v strome žiadny nie je. */
export function walkStep(
  nodes: readonly WalkNode[],
  id: string,
  move: WalkMove
): string | null {
  const node = find(nodes, id)!
  if (move.startsWith("parent")) return node.parent
  let list: string[]
  if (move.startsWith("first")) list = node.children
  else if (move.startsWith("last")) list = node.children.toReversed()
  else list = siblings(nodes, node, move.startsWith("next"))
  const wanted = move.includes("Element")
    ? list.filter((one) => find(nodes, one)!.kind === "element")
    : list
  return wanted[0] ?? null
}

/** Kam výraz dôjde: uzol, `null`, alebo chyba pri čítaní vlastnosti z `null`. */
export type WalkResult = { id: string | null; failed?: WalkMove }

/** Vyhodnotí `document.body` a za ním vlastnosti v poradí. */
export function walkTo(
  nodes: readonly WalkNode[],
  moves: readonly WalkMove[]
): WalkResult {
  let id: string | null = nodes[0].id
  for (const move of moves) {
    if (id === null) return { id: null, failed: move }
    id = walkStep(nodes, id, move)
  }
  return { id }
}

/** Najkratší výraz od `document.body` k uzlu; `null`, ak sa k nemu danými vlastnosťami nedá prísť. */
export function pathTo(
  nodes: readonly WalkNode[],
  target: string,
  moves: readonly WalkMove[]
): WalkMove[] | null {
  const queue: { id: string; path: WalkMove[] }[] = [
    { id: nodes[0].id, path: [] },
  ]
  const seen = new Set([nodes[0].id])
  for (const { id, path } of queue) {
    if (id === target) return path
    for (const move of moves) {
      const next = walkStep(nodes, id, move)
      if (next === null || seen.has(next)) continue
      seen.add(next)
      queue.push({ id: next, path: [...path, move] })
    }
  }
  return null
}

/** Výraz v JavaScripte. */
export const walkCode = (moves: readonly WalkMove[]) =>
  ["document.body", ...moves].join(".")

/** Čo posledný krok vrátil a prečo. */
export function walkExplain(
  nodes: readonly WalkNode[],
  moves: readonly WalkMove[]
): string {
  const { id, failed } = walkTo(nodes, moves)
  const last = moves.at(-1)
  if (failed)
    return `Výraz skončí chybou \`TypeError\`: číta \`${failed}\` z hodnoty \`null\`. Zmenil sa zápis HTML, preto ten istý výraz už nevedie k uzlu.`
  if (!last)
    return "Si v prvku `body`. Klikni na `firstChild` a pozri, čo vráti."
  const node = find(nodes, id)
  if (!node)
    return `\`${last}\` vrátilo \`null\`, taký uzol v strome nie je. Stačilo zmeniť zápis HTML a ten istý výraz vedie inam.`
  if (isBlank(node))
    return `\`${last}\` vrátilo textový uzol, nie prvok. Enter a medzery medzi značkami sú v strome tiež text. Ak chceš iba prvky, prepni vlastnosti.`
  if (node.kind === "text")
    return `\`${last}\` vrátilo text. Je to samostatný uzol, dieťa prvku \`${walkLabel(find(nodes, node.parent)!)}\`, a svoj obsah má v \`nodeValue\`.`
  const skips = last.includes("Element") && last !== "parentElement"
  return `\`${last}\` vrátilo prvok \`${walkLabel(node)}\`.${skips ? " Textové uzly táto vlastnosť preskakuje." : " Prvok má `nodeValue` vždy `null`, jeho text je až v detskom uzle."}`
}

/** Kus zdroja: značka alebo text medzi značkami. */
export type SourcePiece = { text: string; from: number; to: number }

/** Zdroj rozdelený na značky a texty. */
export const sourcePieces = (source: string): SourcePiece[] =>
  Array.from(source.matchAll(TOKEN), ({ 0: text, index }) => ({
    text,
    from: index,
    to: index + text.length,
  }))

/** Čo na `body` vrátia vlastnosti pre všetky uzly a čo iba pre prvky. */
export function compareBody(nodes: readonly WalkNode[]) {
  const [body] = nodes
  const first = (move: WalkMove) =>
    walkLabel(find(nodes, walkStep(nodes, body.id, move))!)
  const elements = body.children.filter(
    (id) => find(nodes, id)!.kind === "element"
  )
  return [
    {
      name: "Prvé dieťa",
      cells: [
        { code: "firstChild", value: first("firstChild") },
        { code: "firstElementChild", value: first("firstElementChild") },
      ],
    },
    {
      name: "Počet detí",
      cells: [
        { code: "childNodes.length", value: `${body.children.length}` },
        { code: "children.length", value: `${elements.length}` },
      ],
    },
  ]
}
