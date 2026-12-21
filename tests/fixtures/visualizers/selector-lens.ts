import type { SelectorLensProps } from "@/components/learn/selector/selector-lens"
import { domTree } from "@/lib/css/dom-tree"
import { explainMatch, selectorParts } from "@/lib/css/selector"

/** HTML ukážky: zoznam s vnoreným zoznamom. */
export const lensHtml = `<ul class="menu"><li>Chlieb</li><li class="cena">Maslo<ul><li>Soľ</li></ul></li></ul>`

const ul = "body > ul:nth-child(1)"
const li = (n: number) => `${ul} > li:nth-child(${n})`
const nested = `${li(2)} > ul:nth-child(1) > li:nth-child(1)`
const tree = domTree(lensHtml)

function matches(
  selector: string,
  prefixes: string[][],
  paths: string[]
): SelectorLensProps["matches"] {
  const parts = selectorParts(selector)
  return paths.map((path) => ({
    path,
    why: [explainMatch(parts, prefixes, path)!],
  }))
}

const fixture = (
  name: string,
  selector: string,
  prefixes: string[][],
  paths: string[]
) => ({
  name,
  props: {
    selector,
    tree,
    matches: matches(selector, prefixes, paths),
    selected: paths[0] ?? null,
  },
})

const lists = [ul, `${li(2)} > ul:nth-child(1)`]

/** Stavy `SelectorLens`: potomok, priame dieťa a selektor bez zhody. */
export const selectorLensFixtures: {
  name: string
  props: Omit<SelectorLensProps, "onSelect">
}[] = [
  fixture(
    "potomok: ul li",
    "ul li",
    [lists, [li(1), li(2), nested]],
    [li(1), li(2), nested]
  ),
  fixture(
    "priame dieťa: .menu > li",
    ".menu > li",
    [[ul], [li(1), li(2)]],
    [li(1), li(2)]
  ),
  fixture("bez zhody: li ul li p", "li ul li p", [], []),
]
