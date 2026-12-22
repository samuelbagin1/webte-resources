import type { DomSnapshot } from "../../protocol"

type PrototypeState = NonNullable<DomSnapshot["prototype"]>

/** Číta vlastníka člena z deskriptorov skutočnej reťaze prototypov DOM. */
export function readPrototype(node: Node, members: readonly string[], active: string[], revision: number): PrototypeState {
  const layers: PrototypeState["layers"] = []
  const remaining = new Set(members)
  for (let proto = Object.getPrototypeOf(node); proto && Object.getPrototypeOf(proto); proto = Object.getPrototypeOf(proto)) {
    const own = [...remaining].filter((member) => Object.hasOwn(proto, member))
    for (const member of own) remaining.delete(member)
    layers.unshift({ name: proto.constructor.name, members: own })
  }
  return { layers, active, revision }
}
