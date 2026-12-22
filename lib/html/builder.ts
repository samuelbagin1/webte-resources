/**
 * Model stavebnice: strom blokov, operácie nad ním a zápis do zoznamov pre
 * `createTransfer` (jeden zoznam na kontajner a jeden na paletu).
 */

/** Značky, ktoré stavebnica ponúka. */
export const BUILDER_TAGS = [
  "header",
  "nav",
  "main",
  "section",
  "article",
  "aside",
  "footer",
  "h1",
  "h2",
  "h3",
  "p",
  "figure",
  "address",
  "div",
  "span",
] as const

/** Značka, ktorú ponúka stavebnica. */
export type BuilderTag = (typeof BUILDER_TAGS)[number]

/** Na čo značka slúži (jedna veta na kartu palety). */
export const TAG_PURPOSE: Record<BuilderTag, string> = {
  header: "Úvod stránky alebo časti: nadpis, logo, navigácia.",
  nav: "Blok hlavných navigačných odkazov.",
  main: "Hlavný obsah stránky, iba raz.",
  section: "Tematický celok, zvyčajne s nadpisom.",
  article: "Samostatný obsah, ktorý dáva zmysel aj mimo stránky.",
  aside: "Doplnkový obsah vedľa hlavného.",
  footer: "Päta stránky alebo časti: autor, kontakt, odkazy.",
  h1: "Nadpis prvej úrovne.",
  h2: "Nadpis druhej úrovne.",
  h3: "Nadpis tretej úrovne.",
  p: "Odsek textu.",
  figure: "Obrázok, diagram alebo kód s popisom.",
  address: "Kontaktné údaje autora.",
  div: "Blok bez významu, na zoskupenie a štýl.",
  span: "Úsek textu bez významu, na štýl.",
}

/** Blok na plátne. */
export interface Block {
  id: string
  tag: BuilderTag
  children: Block[]
}

/** Kľúč koreňového zoznamu plátna (`body`). */
export const ROOT = "body"
/** Kľúč zoznamu palety a predpona jej položiek. */
export const PALETTE = "paleta"
const NEW = "new-"

/** Kľúč položky palety pre značku. */
export const paletteKey = (tag: BuilderTag) => `${NEW}${tag}`
/** Je kľúč položkou palety? */
export const isPaletteKey = (key: string) => key.startsWith(NEW)
/** Značka položky palety. */
export const paletteTag = (key: string) => key.slice(NEW.length) as BuilderTag

/** Všetky bloky v poradí dokumentu. */
export function allBlocks(blocks: readonly Block[]): Block[] {
  return blocks.flatMap((b) => [b, ...allBlocks(b.children)])
}

/** Blok s daným id, ak na plátne je. */
export function findBlock(
  blocks: readonly Block[],
  id: string
): Block | undefined {
  return allBlocks(blocks).find((b) => b.id === id)
}

/** Kontajner bloku a jeho poradie v ňom. */
export function locate(
  blocks: readonly Block[],
  id: string,
  list: string = ROOT
): { list: string; index: number; size: number } | undefined {
  for (const [index, block] of blocks.entries()) {
    if (block.id === id) return { list, index, size: blocks.length }
    const inner = locate(block.children, id, block.id)
    if (inner) return inner
  }
  return undefined
}

/** Zoznamy pre `createTransfer`: kontajner → id detí, navyše paleta. */
export function toLists(blocks: readonly Block[]): Record<string, string[]> {
  const out: Record<string, string[]> = {
    [PALETTE]: BUILDER_TAGS.map(paletteKey),
    [ROOT]: blocks.map((b) => b.id),
  }
  for (const b of allBlocks(blocks)) out[b.id] = b.children.map((c) => c.id)
  return out
}

/** Môže blok `key` ísť do zoznamu `list`? Nie do palety ani do seba. */
export function canHold(
  blocks: readonly Block[],
  key: string,
  list: string
): boolean {
  if (list === PALETTE) return isPaletteKey(key)
  if (list === key) return false
  const moved = findBlock(blocks, key)
  return !moved || !findBlock(moved.children, list)
}

function without(blocks: readonly Block[], id: string): Block[] {
  return blocks
    .filter((b) => b.id !== id)
    .map((b) => ({ ...b, children: without(b.children, id) }))
}

function insert(
  blocks: readonly Block[],
  block: Block,
  list: string,
  index: number
): Block[] {
  const at = (items: readonly Block[]) => [
    ...items.slice(0, index),
    block,
    ...items.slice(index),
  ]
  if (list === ROOT) return at(blocks)
  return blocks.map((b) => ({
    ...b,
    children:
      b.id === list ? at(b.children) : insert(b.children, block, list, index),
  }))
}

/** Strom bez bloku `id` (aj bez jeho detí). */
export const removeBlock = (blocks: readonly Block[], id: string): Block[] =>
  without(blocks, id)

/** Názov bloku alebo zoznamu: `header`, pri viacerých rovnakých `div 2`. */
export function nameOf(blocks: readonly Block[], key: string): string {
  if (key === ROOT || key === PALETTE) return key
  if (isPaletteKey(key)) return paletteTag(key)
  const block = findBlock(blocks, key)
  if (!block) return key
  const same = allBlocks(blocks).filter((b) => b.tag === block.tag)
  return same.length > 1 ? `${block.tag} ${same.indexOf(block) + 1}` : block.tag
}

/** Nové jedinečné id bloku danej značky. */
export function newId(blocks: readonly Block[], tag: BuilderTag): string {
  const used = new Set(allBlocks(blocks).map((b) => b.id))
  let n = 1
  while (used.has(`${tag}-${n}`)) n++
  return `${tag}-${n}`
}

/**
 * Presunie blok (alebo vloží nový z palety) na `index` v zozname `list`.
 * Neplatný presun (do seba, do palety) vráti pôvodný strom.
 */
export function moveBlock(
  blocks: readonly Block[],
  key: string,
  list: string,
  index: number
): Block[] {
  const block = isPaletteKey(key)
    ? { id: newId(blocks, paletteTag(key)), tag: paletteTag(key), children: [] }
    : findBlock(blocks, key)
  if (!block || list === PALETTE || !canHold(blocks, key, list))
    return [...blocks]
  return insert(without(blocks, block.id), block, list, index)
}
