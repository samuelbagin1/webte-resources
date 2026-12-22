/** Čítanie značiek komponentov a ich atribútov zo zdroja MDX. */

/** Jedna značka: názov a atribúty (`"text"` ako reťazec, `{výraz}` ako zdroj výrazu). */
export interface MdxTag {
  name: string
  strings: Record<string, string>
  expressions: Record<string, string>
}

const FENCED = /^ {0,3}(`{3,}|~{3,})[\s\S]*?^ {0,3}\1/gm
const ATTRIBUTE = /\s*([A-Za-z][\w-]*)=/y

/** Index úvodzovky, ktorá zatvára reťazec začínajúci na `from`. */
function closingQuote(source: string, from: number): number {
  for (let i = from + 1; i < source.length; i++) {
    if (source[i] === "\\") i++
    else if (source[i] === source[from]) return i
  }
  return source.length
}

/** Koniec `{…}` začínajúceho na `from`; zátvorky v reťazcoch sa nepočítajú. */
function closingBrace(source: string, from: number): number {
  let depth = 0
  for (let i = from; i < source.length; i++) {
    const char = source[i]
    if (`"'\``.includes(char)) i = closingQuote(source, i)
    else if (char === "{") depth++
    else if (char === "}" && --depth === 0) return i
  }
  throw new Error("Neuzavretý atribút značky")
}

function readTag(source: string, name: string, from: number): MdxTag {
  const tag: MdxTag = { name, strings: {}, expressions: {} }
  let at = from
  for (;;) {
    ATTRIBUTE.lastIndex = at
    const match = ATTRIBUTE.exec(source)
    if (!match) return tag
    const start = ATTRIBUTE.lastIndex
    const brace = source[start] === "{"
    const end = brace ? closingBrace(source, start) : source.indexOf('"', start + 1)
    const value = source.slice(start + 1, end)
    if (brace) tag.expressions[match[1]] = value
    else tag.strings[match[1]] = value
    at = end + 1
  }
}

/** Vráti značky s menom z `names` v poradí zdroja; bloky kódu preskočí. */
export function findTags(source: string, names: readonly string[]): MdxTag[] {
  const text = source.replace(FENCED, "")
  const pattern = new RegExp(`<(${names.join("|")})(?=[\\s/>])`, "g")
  return [...text.matchAll(pattern)].map((m) => readTag(text, m[1], m.index + m[0].length))
}
