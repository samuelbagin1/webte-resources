/** Spojí rovnaké výpisy, ktoré idú za sebou. */
export function groupLog(lines: readonly string[]): { text: string; count: number }[] {
  const groups: { text: string; count: number }[] = []
  for (const text of lines) {
    const last = groups.at(-1)
    if (last?.text === text) last.count++
    else groups.push({ text, count: 1 })
  }
  return groups
}
