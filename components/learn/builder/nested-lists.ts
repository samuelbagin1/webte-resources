/**
 * Vnorené zoznamy pre `createTransfer`: pri ukazovateli vyberie prvý
 * prihlásený zoznam, ktorý ho obsahuje, takže vonkajší by vždy vyhral nad
 * vnútorným. Zoznamy sa preto po každej zmene prihlásia znova od najhlbšieho.
 */

type Bind = (el: HTMLElement, list: string) => () => void

function depth(el: Element): number {
  return el.parentElement ? depth(el.parentElement) + 1 : 0
}

/** Obalí `bindList` tak, že vnútorný zoznam má pri ťahaní prednosť. */
export function deepestFirst(bind: Bind): Bind {
  const lists = new Map<HTMLElement, { list: string; off?: () => void }>()
  const resort = () => {
    for (const entry of lists.values()) entry.off?.()
    const ordered = [...lists].sort(([a], [b]) => depth(b) - depth(a))
    for (const [el, entry] of ordered) entry.off = bind(el, entry.list)
  }
  return (el, list) => {
    lists.set(el, { list })
    resort()
    return () => {
      lists.get(el)?.off?.()
      lists.delete(el)
      resort()
    }
  }
}
