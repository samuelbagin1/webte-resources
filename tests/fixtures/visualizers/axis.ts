import type { AxisFactsProps } from "@/components/learn/axis/axis-facts"
import type { StyledBox } from "@/lib/css/layout"

const none = { top: 0, right: 0, bottom: 0, left: 0 }

/** Zmeraný prvok bez marginov, paddingu a okraja. */
export function styled(
  x: number,
  y: number,
  w: number,
  h: number,
  styles: Record<string, string> = {}
): StyledBox {
  return {
    content: { w, h },
    padding: none,
    border: none,
    margin: none,
    rect: { x, y, w, h },
    sizing: "border-box",
    styles,
  }
}

const item = { "flex-grow": "0", "flex-shrink": "1", "flex-basis": "auto" }

/** Lišta 400 px: logo a dva odkazy v riadku s medzerou 10 px. */
export const flexRow: AxisFactsProps = {
  mode: "flex",
  selector: ".nav",
  container: styled(0, 0, 400, 40, {
    display: "flex",
    "flex-direction": "row",
    "column-gap": "10px",
  }),
  items: [
    styled(0, 0, 100, 40, item),
    styled(110, 0, 60, 40, item),
    styled(180, 0, 60, 40, item),
  ],
  labels: ["a.logo", "a „Úvod“", "a „Kurzy“"],
}

/** Mriežka 2 × 2 s pomenovanými oblasťami. */
export const gridAreas: AxisFactsProps = {
  mode: "grid",
  selector: ".stranka",
  container: styled(0, 0, 330, 90, {
    display: "grid",
    "grid-template-columns": "120px 200px",
    "grid-template-rows": "40px 40px",
    "column-gap": "10px",
    "row-gap": "10px",
    "grid-template-areas": '"hlavicka hlavicka" "panel obsah"',
  }),
  items: [],
  labels: [],
}

/** Stavy `AxisFacts` v katalógu. */
export const axisFixtures = [
  { name: "Flexbox v riadku", props: flexRow },
  { name: "Grid s oblasťami", props: gridAreas },
  {
    name: "Ešte nie je flex",
    props: {
      ...flexRow,
      container: styled(0, 0, 400, 80, { display: "block" }),
    },
  },
]
