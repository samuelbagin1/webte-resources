import type { ChangeLogProps } from "@/components/learn/change-log"
import type { ChangeRow } from "@/lib/diff/style-diff"

const row = (r: Partial<ChangeRow> & Pick<ChangeRow, "selector" | "prop" | "label" | "before" | "after">): ChangeRow => ({
  count: 1,
  ...r,
})

/** Stavy panelu „Čo sa zmenilo“ pre `/katalog` a testy. */
export const changeLogFixtures: { name: string; props: ChangeLogProps }[] = [
  {
    name: "Riadky s počtom prvkov",
    props: {
      rows: [
        row({ selector: "table", prop: "border-collapse", label: "zlúčenie okrajov", before: "separate", after: "collapse" }),
        row({ selector: "td", prop: "padding", label: "vnútorný okraj", before: "1px", after: "8px", count: 4 }),
      ],
    },
  },
  {
    name: "Ďalšie zmeny nad limit",
    props: {
      rows: [
        row({ selector: ".karta", prop: "width", label: "šírka", before: "200px", after: "240px" }),
        row({ selector: ".karta", prop: "padding", label: "vnútorný okraj", before: "0px", after: "20px" }),
      ],
      more: 3,
    },
  },
  {
    name: "Prázdny stav",
    props: { rows: [], isEmpty: true },
  },
  {
    name: "S výpočtom",
    props: {
      rows: [row({ selector: ".karta", prop: "width", label: "šírka", before: "200px", after: "240px" })],
      math: "200 + 20 + 20 = 240",
    },
  },
]
