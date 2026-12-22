/** Posun krokov cez UI SDK bridge s úzkym zoznamom povolených akcií. */

import { createAgent, type AgentAction } from "@ui-sdk/core/agent"

/** Ďalší, predchádzajúci krok, alebo číslo kroku od 1. */
export type StepMove = "next" | "prev" | number

/** Scéna na stránke: názov je prístupný názov skupiny prehrávača. */
export interface StepTarget {
  title: string
}

const ACTIONS = ["next", "prev", "goTo"]

/** Bridge smie iba posúvať kroky prehrávača; všetko ostatné odmietne. */
export function allowLessonStep(step: Pick<AgentAction, "component" | "action" | "confirm">): boolean {
  return step.component === "step-player" && ACTIONS.includes(step.action) && !step.confirm
}

type Bridge = ReturnType<typeof createAgent>

function findPlayer(agent: Bridge, title: string): string {
  const player = agent.snapshot().find((c) => c.component === "step-player" && c.label === title)
  if (!player) throw new Error("Scéna na stránke nie je.")
  return player.ref
}

/** Krok s číslom `n` pomenuje bridge jeho id, ktoré prehrávač vymenúva v položkách. */
async function stepId(agent: Bridge, ref: string, n: number): Promise<string> {
  const found = await agent.query({ within: ref })
  const item = Array.isArray(found) ? found[0]?.items?.[n - 1] : undefined
  if (!item) throw new Error("Krok sa nenašiel.")
  return item.value
}

/** Vytvorí bridge (iba v prehliadači) a vráti funkciu, ktorá posunie scénu. */
export function createStepControl() {
  let bridge: Bridge | undefined
  return async (target: StepTarget, move: StepMove): Promise<void> => {
    bridge ??= createAgent({ allow: allowLessonStep })
    const ref = findPlayer(bridge, target.title)
    const step =
      typeof move === "number"
        ? { ref, action: "goTo", args: [await stepId(bridge, ref, move)] }
        : { ref, action: move }
    const result = await bridge.act({ steps: [step] })
    if (!result.ok) throw new Error("Krok sa nepodarilo posunúť.")
    // Scéna sa prekreslí až po zmene stavu; čítanie musí vidieť nový krok.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  }
}
