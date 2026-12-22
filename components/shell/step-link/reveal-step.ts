import { parseStepHash } from "@/lib/step/hash"

/** Ako dlho sa čaká na scénu a ako dlho sa drží na mieste, kým sa stránka nad ňou dokresľuje. */
const SETTLE_MS = 3000

/** Vstup používateľa, po ktorom sa stránka už neposúva. */
const USER_INPUT = ["wheel", "touchstart", "pointerdown", "keydown"] as const

/** Scéna, ktorej patrí hash `#krok-<scena>-<n>`. */
export function findStepScene(hash: string, root: ParentNode = document): HTMLElement | undefined {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-step-scene]")).find(
    (el) => parseStepHash(hash, el.dataset.stepScene ?? "", Number(el.dataset.stepCount)) !== null
  )
}

function show(scene: HTMLElement) {
  scene.scrollIntoView({ block: "start", behavior: "instant" })
}

/** Ako pri bežnej kotve: fokus prejde na cieľ, aby klávesy a čítačka začali v scéne. */
function focus(scene: HTMLElement) {
  scene.setAttribute("tabindex", "-1")
  scene.focus({ preventScroll: true })
}

/**
 * Posunie stránku na scénu z hashu a presunie na ňu fokus. Scéna v záložke sa
 * pripája neskôr, preto sa na ňu počká. Kým používateľ nič neurobí, poloha sa
 * po zmene výšky stránky obnoví. Vracia funkciu, ktorá sledovanie ukončí.
 */
export function revealStep(hash: string): () => void {
  if (!hash.startsWith("#krok-")) return () => {}
  let scene: HTMLElement | undefined
  let mutations: MutationObserver | undefined
  let resizes: ResizeObserver | undefined
  const stop = () => {
    mutations?.disconnect()
    resizes?.disconnect()
    window.clearTimeout(timer)
    for (const type of USER_INPUT) window.removeEventListener(type, stop, true)
  }
  const arrive = () => {
    scene = findStepScene(hash)
    if (!scene) return
    mutations?.disconnect()
    show(scene)
    focus(scene)
    if (typeof ResizeObserver === "undefined") return
    resizes = new ResizeObserver(() => scene && show(scene))
    resizes.observe(document.body)
  }
  const timer = window.setTimeout(stop, SETTLE_MS)
  for (const type of USER_INPUT) window.addEventListener(type, stop, { capture: true, passive: true })
  arrive()
  if (!scene) {
    mutations = new MutationObserver(arrive)
    mutations.observe(document.body, { childList: true, subtree: true })
  }
  return stop
}
