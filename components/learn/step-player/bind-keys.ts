import { isRTL } from "@ui-sdk/core"

import type { createStepApi } from "./api"
import {
  forgetScene,
  markActiveScene,
  resolveStepKey,
  type StepKeyAction,
} from "./keyboard"

type Api = ReturnType<typeof createStepApi>

function run(action: StepKeyAction, api: Api, event: KeyboardEvent) {
  if (action === "next") api.next(event, "shortcut")
  else if (action === "prev") api.prev(event, "shortcut")
  else if (action === "reset") api.reset(event)
  else api.toggle()
}

/**
 * Pripojí klávesy scény: ← → medzera R na dokumente a sledovanie aktívnej scény.
 * Vráti funkciu na odpojenie.
 */
export function bindStepKeys(el: HTMLElement, api: Api): () => void {
  const onKey = (event: KeyboardEvent) => {
    const action = resolveStepKey(event, el, isRTL(el))
    if (!action) return
    event.preventDefault()
    run(action, api, event)
  }
  const mark = () => markActiveScene(el)
  document.addEventListener("keydown", onKey)
  el.addEventListener("focusin", mark)
  el.addEventListener("pointerdown", mark)
  return () => {
    document.removeEventListener("keydown", onKey)
    el.removeEventListener("focusin", mark)
    el.removeEventListener("pointerdown", mark)
    forgetScene(el)
  }
}
