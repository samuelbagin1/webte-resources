/** Filtrovanie kariet atlasu podľa textu a kategórie. */

import type { TagInfo } from "@/lib/scenario/tags"

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

/**
 * Tagy z kategórie `group`, ktorých značka alebo účel obsahuje `query` bez
 * ohľadu na diakritiku. Dotaz v tvare `<p>` hľadá presne značku.
 */
export function filterTags(
  tags: readonly TagInfo[],
  query: string,
  group?: string
): TagInfo[] {
  const q = fold(query.trim())
  const exact = /^<\/?([a-z0-9]+)>?$/.exec(q)?.[1]
  return tags.filter((tag) => {
    if (group && tag.group !== group) return false
    if (exact) return tag.name === exact
    return !q || fold(`${tag.name} ${tag.purpose}`).includes(q)
  })
}
