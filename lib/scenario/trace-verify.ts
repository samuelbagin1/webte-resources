/** Spoločná časť `verify`: výpisy trace musia zodpovedať skutočnému behu. */

import type { TraceData, TraceRun, TraceVerify } from "./trace"

/** Porovná texty, poradie a riadky výpisov a riadky kroku, ktorý ich tvrdí. */
export function consoleProblems(scenario: TraceData, run: TraceRun): string[] {
  const expected = scenario.steps.flatMap((step) => step.added.map((out) => ({ ...out, step })))
  const problems = expected.flatMap(({ line, step }) =>
    step.lines.includes(line) ? [] : [`krok „${step.id}“: výpis z riadku ${line} nie je v lines`]
  )
  const written = expected.map((o) => `${o.line}: ${o.text}`)
  const actual = run.console.map((o) => `${o.line}: ${o.text}`)
  if (JSON.stringify(written) !== JSON.stringify(actual)) {
    problems.push(`konzola: trace má [${written.join(" | ")}], beh dal [${actual.join(" | ")}]`)
  }
  return problems
}

/** `verify` pre scény, kde sa dajú pozorovať iba výpisy a chyby. */
export const verifyConsole: TraceVerify<unknown> = consoleProblems
