import { LEAK_INFO } from "@/lib/memory/leak-info"
import { ref } from "@/lib/scenario/trace-memory"
import type { ReachState } from "@/lib/scenario/trace-reach"

/** Objekt odpojený od `window` a dosiahnuteľný objekt. */
export const reachBefore: ReachState = {
  vars: { window: ref(0) },
  objects: { 0: { app: ref(1) }, 1: { kosik: ref(2) }, 2: { ks: 1 } },
  places: { 0: { name: "window", col: 1, row: 1 }, 1: { name: "app", col: 2, row: 1 }, 2: { name: "kosik", col: 3, row: 1 } },
}

/** Po `app.kosik = null`, fáza mark. */
export const reachMarked: ReachState = {
  ...reachBefore,
  objects: { ...reachBefore.objects, 1: { kosik: null } },
  phase: "mark",
}

/** Cesta od `window` pri zabudnutom poslucháči. */
export const holderPath = LEAK_INFO.listener.unik.path
