import { useState } from "react"

import {
  allBlocks,
  canHold,
  findBlock,
  locate,
  moveBlock,
  nameOf as blockName,
  PALETTE,
  removeBlock,
  ROOT,
  toLists,
  type Block,
  type BuilderTag,
  paletteKey,
} from "@/lib/html/builder"
import { validateBlocks } from "@/lib/html/rules"

/** Stav stavebnice: strom blokov, cieľ pridávania a akcie tlačidiel. */
export function useBuilder() {
  const [blocks, setBlocks] = useState<Block[]>([])
  const [into, setInto] = useState<string>(ROOT)
  const [status, setStatus] = useState("")
  const target = into === ROOT || findBlock(blocks, into) ? into : ROOT

  const nameOf = (key: string) => blockName(blocks, key)

  const move = (key: string, list: string, index: number) =>
    setBlocks((old) => moveBlock(old, key, list, index))

  return {
    blocks,
    target,
    setInto,
    status,
    nameOf,
    move,
    issues: validateBlocks(blocks),
    lists: toLists(blocks),
    order: [PALETTE, ROOT, ...allBlocks(blocks).map((b) => b.id)],
    accepts: (key: string, list: string) => canHold(blocks, key, list),
    /** Kontajnery, do ktorých sa dá blok presunúť. */
    targetsFor: (key: string) => {
      const from = locate(blocks, key)?.list
      return [ROOT, ...allBlocks(blocks).map((b) => b.id)].filter(
        (list) => list !== from && canHold(blocks, key, list)
      )
    },
    place: (key: string) => locate(blocks, key),
    add(tag: BuilderTag) {
      const size = toLists(blocks)[target].length
      move(paletteKey(tag), target, size)
      setStatus(`Pridané: ${tag} do ${nameOf(target)}.`)
    },
    shift(key: string, delta: number) {
      const at = locate(blocks, key)
      if (!at) return
      const index = at.index + delta
      if (index < 0 || index >= at.size) return
      move(key, at.list, index)
      setStatus(
        `${nameOf(key)}: ${nameOf(at.list)}, pozícia ${index + 1} z ${at.size}.`
      )
    },
    moveInto(key: string, list: string) {
      move(key, list, toLists(blocks)[list].length)
      setStatus(`Presunuté: ${nameOf(key)} do ${nameOf(list)}.`)
    },
    remove(key: string) {
      setStatus(`Odstránené: ${nameOf(key)}.`)
      setBlocks((old) => removeBlock(old, key))
    },
    clear() {
      setBlocks([])
      setInto(ROOT)
      setStatus("Plátno je prázdne.")
    },
  }
}

/** Stav a akcie stavebnice, ako ich dostávajú jej časti. */
export type BuilderApi = ReturnType<typeof useBuilder> & {
  /** Vráti fokus na blok (`null` = na výber cieľa palety). */
  focus: (id: string | null) => void
}
