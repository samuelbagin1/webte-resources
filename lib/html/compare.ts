/** Porovnanie postavenej stránky s cieľovou štruktúrou stavebnice. */

/** Uzol porovnávaného stromu. */
export interface TreeNode {
  tag: string
  children: readonly TreeNode[]
}

/** Dvojice zhodných značiek v poradí (najdlhšia spoločná podpostupnosť). */
function align(a: readonly TreeNode[], b: readonly TreeNode[]) {
  const len = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0)
  )
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      len[i][j] =
        a[i].tag === b[j].tag
          ? len[i + 1][j + 1] + 1
          : Math.max(len[i + 1][j], len[i][j + 1])
  const pairs: [number, number][] = []
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i].tag === b[j].tag) pairs.push([i++, j++])
    else if (len[i + 1][j] >= len[i][j + 1]) i++
    else j++
  }
  return pairs
}

/**
 * Rozdiely oproti cieľu ako vety: čo v ktorom prvku chýba, čo je navyše a čo
 * je v nesprávnom poradí. Prázdny zoznam = stromy sa zhodujú.
 */
export function compareTrees(
  built: readonly TreeNode[],
  target: readonly TreeNode[],
  where = "body"
): string[] {
  const pairs = align(built, target)
  const extra = built.filter((_, i) => !pairs.some(([x]) => x === i))
  const missing = target.filter((_, j) => !pairs.some(([, y]) => y === j))
  const moved = missing.filter((m) => extra.some((e) => e.tag === m.tag))
  const without = (list: readonly TreeNode[]) => {
    const rest = moved.map((m) => m.tag)
    return list.filter((n) => {
      const at = rest.indexOf(n.tag)
      if (at >= 0) rest.splice(at, 1)
      return at < 0
    })
  }
  return [
    ...without(missing).map((n) => `V \`${where}\` chýba \`${n.tag}\`.`),
    ...without(extra).map((n) => `V \`${where}\` je navyše \`${n.tag}\`.`),
    ...moved.map((n) => `V \`${where}\` je \`${n.tag}\` v nesprávnom poradí.`),
    ...pairs.flatMap(([i, j]) =>
      compareTrees(built[i].children, target[j].children, target[j].tag)
    ),
  ]
}
