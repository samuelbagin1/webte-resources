const tags = new Set(["p", "strong", "span", "div", "hr", "ul", "li"])
const literal = '"(?:[^"\\\\\x00-\x1f]|\\\\["\\\\/bfnrt]|\\\\u[0-9a-fA-F]{4})*"'
const name = "([a-zA-Z][a-zA-Z0-9_]{0,23})"
const create = new RegExp(`^const ${name} = document\\.createElement\\((${literal})\\);?$`)
const text = new RegExp(`^${name}\\.textContent = (${literal});?$`)
const append = new RegExp(`^document\\.body\\.appendChild\\(${name}\\);?$`)
const remove = new RegExp(`^${name}\\.remove\\(\\);?$`)

/** Interpretuje jeden ohraničený príkaz nad vlastnými uzlami konzoly. */
export function createDomCommands() {
  const nodes = new Map<string, HTMLElement>()

  function nodeOf(key: string) {
    const node = nodes.get(key)
    if (!node) throw new Error("Premenná ešte neexistuje.")
    return node
  }

  function createNode(key: string, value: string) {
    const tag: string = JSON.parse(value)
    if (!tags.has(tag)) throw new Error("Tento názov prvku konzola nepodporuje.")
    if (nodes.has(key)) throw new Error("Premenná už existuje.")
    if (nodes.size >= 24) throw new Error("Konzola dosiahla limit 24 premenných. Obnov krok.")
    nodes.set(key, document.createElement(tag))
  }

  function run(input: string) {
    if (input.length > 2048) throw new Error("Príkaz je príliš dlhý.")
    const source = input.trim()
    const declaration = create.exec(source)
    if (declaration) return createNode(declaration[1], declaration[2])
    const assignment = text.exec(source)
    if (assignment) {
      nodeOf(assignment[1]).textContent = JSON.parse(assignment[2])
      return
    }
    const insertion = append.exec(source)
    if (insertion) {
      document.body.appendChild(nodeOf(insertion[1]))
      return
    }
    const deletion = remove.exec(source)
    if (deletion) return nodeOf(deletion[1]).remove()
    throw new Error("Použi jeden z podporovaných príkazov uvedených pri konzole.")
  }

  return {
    run,
    readings: () => Object.fromEntries([...nodes].map(([key, node]) => [`konzola.${key}`, () => node])),
  }
}
