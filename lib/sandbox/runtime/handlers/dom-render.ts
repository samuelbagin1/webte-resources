import type { DomSnapshot, Reply, Request } from "../../protocol"
import { observeDomSize } from "./dom-size"
import { createKeeper, withRestored } from "./dom-keep"
import { createDomLab } from "./dom-lab"
import { loadDom } from "./dom-document"
import { createDomNavigator } from "./dom-navigate"
import { runDom } from "./dom-run"
import { createDomRecorder } from "./dom-snapshot"

type Send = (r: Reply) => void
let session: { id: string; cursor: ReturnType<typeof createDomNavigator>; refresh: () => void; stop: () => void; command?: (source: string) => void } | undefined

function observe(snapshot: () => DomSnapshot, current: DomSnapshot, detached: ReadonlySet<Node>, send: (tree: DomSnapshot) => void) {
  let last = JSON.stringify(current)
  let timer: ReturnType<typeof setTimeout>
  const observer = new MutationObserver(refresh)
  function refresh() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const tree = snapshot()
      const key = JSON.stringify(tree)
      if (key !== last) {
        last = key
        send(tree)
      }
      watch()
    }, 50)
  }
  function watch() {
    observer.disconnect()
    const options = { subtree: true, childList: true, attributes: true, characterData: true }
    for (const root of [document, ...detached]) observer.observe(root, options)
  }
  watch()
  return { refresh, stop() { observer.disconnect(); clearTimeout(timer) } }
}

/** Obnoví dokument DOM scény a vráti snímky pre deterministický rozdiel. */
export function handleDomRender(msg: Extract<Request, { type: "dom-render" }>, send: Send) {
  session?.stop()
  session = undefined
  let previous: DomSnapshot | undefined
  if (msg.from !== undefined) {
    loadDom(msg.from)
    previous = createDomRecorder(msg.fromImplied).capture()
  }
  loadDom(msg.html, msg.css)
  let refresh = () => {}
  const lab = createDomLab(msg.lab, () => refresh())
  const { capture, identify, detached } = createDomRecorder(msg.implied, lab.count)
  const target = msg.target
  const { before, current, snapshot } = runDom(msg.blocks, (read) => {
    const tree = { ...capture({ ...read, ...lab.commands?.readings() }), ...lab.data() }
    return target ? { ...tree, focus: Array.from(document.querySelectorAll(target), (node) => identify(node)) } : tree
  }, lab.api)
  const cursor = createDomNavigator(identify, msg.goal)
  const keep = createKeeper(msg.keep)
  if (msg.restore) keep.restore(msg.restore)
  const shown = msg.restore ? snapshot() : current
  const start = msg.restore ? withRestored(before, current, shown) : before
  const observer = observe(snapshot, shown, detached, (tree) =>
    send({ type: "mutation", renderId: msg.id, tree, added: keep.added() }))
  refresh = observer.refresh
  send({ type: "result", id: msg.id, before: previous ?? start, snapshot: shown, cursor: cursor.state() })
  const stopSize = observeDomSize(send)
  session = {
    id: msg.id, cursor, refresh,
    command: lab.commands && ((source) => { lab.commands?.run(source); refresh() }),
    stop: () => { observer.stop(); stopSize(); lab.stop?.() },
  }
}

/** Posunie kurzor iba v dokumente, pre ktorý bola operácia vyžiadaná. */
export function handleDomNavigate(msg: Extract<Request, { type: "dom-navigate" }>, send: Send) {
  const cursor = session?.id === msg.renderId ? session.cursor.move(msg) : undefined
  send({ type: "result", id: msg.id, cursor })
}


/** Príkaz platí iba pre aktívne prehratie s povolenou mini konzolou. */
export function handleDomCommand(msg: Extract<Request, { type: "dom-command" }>, send: Send) {
  if (session?.id !== msg.renderId || !session.command) throw new Error("Konzola už nie je aktívna.")
  session.command(msg.source)
  send({ type: "result", id: msg.id })
}


/** Prečíta stav scén po bežnej interakcii, aj keď nevznikla DOM mutácia. */
export function refreshDom() {
  session?.refresh()
}
