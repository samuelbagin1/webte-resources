/** Hĺbka vnorenia v selektore: zátvorky `()`, `[]`, úvodzovky a escapované znaky. */

const OPEN = "(["
const CLOSE = ")]"

/** Stav čítania jedného znaku. */
interface State {
  depth: number
  quote: string
}

function step(state: State, ch: string): State {
  const { depth, quote } = state
  if (quote) return { depth, quote: ch === quote ? "" : quote }
  if (ch === '"' || ch === "'") return { depth, quote: ch }
  if (OPEN.includes(ch)) return { depth: depth + 1, quote }
  return { depth: CLOSE.includes(ch) ? depth - 1 : depth, quote }
}

/**
 * Pre každý znak povie, či je „na vrchu“ (mimo zátvoriek, úvodzoviek a nie je
 * escapovaný). Zatváracia zátvorka, ktorá vracia na vrch, je na vrchu tiež.
 */
export function topLevel(text: string): boolean[] {
  let state: State = { depth: 0, quote: "" }
  const top: boolean[] = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\") {
      top.push(false, false)
      i++
      continue
    }
    state = step(state, text[i])
    top.push(state.depth === 0 && !state.quote)
  }
  return top.slice(0, text.length)
}
