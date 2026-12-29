/** Tempo automatického prehrávania na celom webe: jeden riadok kódu trvá jednu sekundu. */
import { codeAt, computeLineMarks, type CodeVersions } from "@/lib/code/line-marks"

/** Čas na jeden riadok v milisekundách. */
export const LINE_MS = 1000

/** Trvanie kroku podľa počtu jeho riadkov; krok bez riadkov trvá ako jeden. */
export const stepMs = (lines: number) => Math.max(1, lines) * LINE_MS

/** Počet neprázdnych riadkov, ktoré krok v kóde zvýrazní, inak pridá, zmení alebo odstráni. */
export function linesInStep(code: CodeVersions, step: number): number {
  const text = codeAt(code, step)
  const states = computeLineMarks(code, step).filter((_, i) => text[i].trim())
  const focused = states.filter((s) => s.focus).length
  return focused || states.filter((s) => ["new", "changed", "removed"].includes(s.mark)).length
}
