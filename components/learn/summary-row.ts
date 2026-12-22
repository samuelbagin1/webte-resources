import type { ChangeRow } from "@/lib/diff/style-diff"

/** Riadok panelu „Čo sa zmenilo“ z hotového textu. */
export const summaryRow = (summary: string): ChangeRow => ({
  selector: summary,
  prop: "",
  label: "",
  summary,
  before: "",
  after: "",
  count: 1,
})
