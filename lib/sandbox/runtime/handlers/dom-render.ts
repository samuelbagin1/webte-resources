import type { DomSnapshot, Reply, Request } from "../../protocol"
import { observeDomSize } from "./dom-size"
import { loadDom } from "./dom-document"
import { createDomNavigator } from "./dom-navigate"
import { runDom } from "./dom-run"
import { createDomRecorder } from "./dom-snapshot"

type Send = (r: Reply) => void
let session: { id: string; cursor: ReturnType<typeof createDomNavigator>; stop: () => void } | undefined

function observe(renderId: string, snapshot: () => DomSnapshot, detached: ReadonlySet<Node>, send: Send) {
  let timer: ReturnType<typeof setTimeout>
  const observer = new MutationObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      send({ type: "mutation", renderId, tree: snapshot() })
      watch()
    }, 50)
  })
  function watch() {
    observer.disconnect()
    const options = { subtree: true, childList: true, attributes: true, characterData: true }
    for (const root of [document, ...detached]) observer.observe(root, options)
  }
  watch()
  return () => {
    observer.disconnect()
    clearTimeout(timer)
  }
}

/** Obnoví dokument DOM scény a vráti snímky pre deterministický rozdiel. */
export function handleDomRender(msg: Extract<Request, { type: "dom-render" }>, send: Send) {
  session?.stop()
  let previous: DomSnapshot | undefined
  if (msg.from !== undefined) {
    loadDom(msg.from)
    previous = createDomRecorder(msg.fromImplied).capture()
  }
  loadDom(msg.html, msg.css)
  const { capture, identify, detached } = createDomRecorder(msg.implied)
  const target = msg.target
  const { before, current, snapshot } = runDom(msg.blocks, (read) => {
    const tree = capture(read)
    return target ? { ...tree, focus: Array.from(document.querySelectorAll(target), (node) => identify(node)) } : tree
  })
  const cursor = createDomNavigator(identify, msg.goal)
  const stop = observe(msg.id, snapshot, detached, send)
  send({ type: "result", id: msg.id, before: previous ?? before, snapshot: current, cursor: cursor.state() })
  const stopSize = observeDomSize(send)
  session = { id: msg.id, cursor, stop: () => { stop(); stopSize() } }
}

/** Posunie kurzor iba v dokumente, pre ktorý bola operácia vyžiadaná. */
export function handleDomNavigate(msg: Extract<Request, { type: "dom-navigate" }>, send: Send) {
  const cursor = session?.id === msg.renderId ? session.cursor.move(msg) : undefined
  send({ type: "result", id: msg.id, cursor })
}
