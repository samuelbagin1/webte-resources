import { DOM_PROPERTIES, type DomCursor, type DomNode, type Request } from "../../protocol"

type Navigate = Extract<Request, { type: "dom-navigate" }>
type Property = Exclude<Navigate["property"], "reset">

function available(node: Node | null): Property[] {
  return DOM_PROPERTIES.filter((prop) => node && prop in node)
}

function next(node: Node, property: Property, index: number): Node | null {
  const value = node[property as keyof Node] as Node | NodeList | HTMLCollection | null
  return value instanceof Node ? value : value?.item(index) ?? null
}

/** Kurzor používa skutočné navigačné vlastnosti uzla v iframe. */
export function createDomNavigator(identify: (node: Node) => DomNode["id"], goal?: string) {
  let node: Node | null = document
  let expression = "document"
  let moves = 0

  function state(): DomCursor {
    return {
      id: node && identify(node),
      expression, moves,
      actions: available(node),
      count: node?.childNodes.length ?? 0,
      reached: node?.nodeValue?.trim() === goal && goal !== undefined,
    }
  }

  return {
    state,
    move({ property, index = 0 }: Navigate) {
      if (property === "reset") {
        node = document
        expression = "document"
        moves = 0
      } else if (node && available(node).includes(property)) {
        node = next(node, property, index)
        const subscript = property === "childNodes" || property === "children" ? `[${index}]` : ""
        expression += `.${property}${subscript}`
        moves++
      }
      return state()
    },
  }
}
