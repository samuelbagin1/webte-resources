import type { Change, Reply, Request, Watch } from "../../protocol"

type Snapshot = Map<string, string>

/** Zachytí vypočítané hodnoty sledovaných vlastností a rozmery prvkov zhodných so selektorom. */
function snapshot(watch: Watch): Snapshot {
  const out: Snapshot = new Map()
  document.querySelectorAll(watch.selector).forEach((el, i) => {
    const key = `${watch.selector}#${i}`
    const cs = getComputedStyle(el)
    for (const prop of watch.props)
      out.set(`${key}|${prop}`, cs.getPropertyValue(prop))
    const r = el.getBoundingClientRect()
    out.set(`${key}|box-width`, `${r.width}px`)
    out.set(`${key}|box-height`, `${r.height}px`)
  })
  return out
}

function diff(selector: string, before: Snapshot, after: Snapshot): Change[] {
  const items: Change[] = []
  for (const [key, b] of before) {
    const a = after.get(key) ?? ""
    if (a !== b)
      items.push({ selector, prop: key.split("|")[1], before: b, after: a })
  }
  return items
}

/** Vymení `<style id="lesson">` bez resetu DOM a (ak je `watch`) vráti iba zmenené hodnoty. */
export function handlePatchCss(
  msg: Extract<Request, { type: "patch-css" }>,
  send: (r: Reply) => void
) {
  const style = document.getElementById("lesson")
  if (!style) throw new Error('Chýba <style id="lesson"> (najprv render)')
  const before = msg.watch ? snapshot(msg.watch) : null
  style.textContent = msg.css
  if (msg.watch && before) {
    send({
      type: "changes",
      id: msg.id,
      items: diff(msg.watch.selector, before, snapshot(msg.watch)),
    })
  } else {
    send({ type: "result", id: msg.id })
  }
}
