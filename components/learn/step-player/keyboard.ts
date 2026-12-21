/** Mapovanie kláves scény na akcie a pravidlo, kedy sa klávesy vôbec berú. */
export type StepKeyAction = "next" | "prev" | "toggle" | "reset"

const EDITABLE =
  "input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='spinbutton'], [role='listbox']"
const ACTIVATES_ON_SPACE = "button, a[href], summary, [role='button']"

/** Posledná scéna, s ktorou používateľ pracoval. Klávesy na `body` patria jej. */
let activeScene: HTMLElement | null = null

/** Zapamätá scénu ako aktívnu (volá sa pri fokuse a kliknutí do scény). */
export function markActiveScene(el: HTMLElement): void {
  activeScene = el
}

/** Zabudne scénu, ktorá zmizla zo stránky. */
export function forgetScene(el: HTMLElement): void {
  if (activeScene === el) activeScene = null
}

function belongsToScene(
  target: EventTarget | null,
  scene: HTMLElement
): boolean {
  if (!(target instanceof Node)) return false
  if (scene.contains(target)) return true
  const onBody = target === document.body || target === document.documentElement
  if (!onBody) return false
  if (activeScene && activeScene.isConnected) return activeScene === scene
  return (
    document.querySelector<HTMLElement>('[data-slot="step-player"]') === scene
  )
}

const KEY_ACTIONS: Record<string, StepKeyAction> = {
  " ": "toggle",
  Spacebar: "toggle",
  r: "reset",
  R: "reset",
}

function actionForKey(key: string, rtl: boolean): StepKeyAction | null {
  if (key === "ArrowRight") return rtl ? "prev" : "next"
  if (key === "ArrowLeft") return rtl ? "next" : "prev"
  return KEY_ACTIONS[key] ?? null
}

function targetElement(event: KeyboardEvent): Element | null {
  return event.target instanceof Element ? event.target : null
}

/**
 * Klávesa scénu nezaujíma: modifikátor, pole na písanie alebo udalosť mimo
 * scény (na `body` patrí naposledy použitej, inak prvej na stránke).
 */
export function isBlocked(event: KeyboardEvent, scene: HTMLElement): boolean {
  const modified =
    event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey
  return (
    modified ||
    !belongsToScene(event.target, scene) ||
    !!targetElement(event)?.closest(EDITABLE)
  )
}

/**
 * Akcia pre stlačenú klávesu, alebo `null`, keď ju scéna nemá brať. Klávesy
 * sa neberú v poliach na písanie, s modifikátormi a pri medzere na prvku,
 * ktorý sa medzerou aktivuje sám (tlačidlo, odkaz).
 */
export function resolveStepKey(
  event: KeyboardEvent,
  scene: HTMLElement,
  rtl = false
): StepKeyAction | null {
  if (isBlocked(event, scene)) return null
  const action = actionForKey(event.key, rtl)
  const activatesOnSpace = !!targetElement(event)?.closest(ACTIVATES_ON_SPACE)
  return action === "toggle" && activatesOnSpace ? null : action
}
