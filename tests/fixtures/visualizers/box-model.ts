import type { BoxModelProps } from "@/components/learn/box/box-model"
import type { BoxMetrics } from "@/lib/css/box-model"

const sides = (n: number) => ({ top: n, right: n, bottom: n, left: n })

/** Karta 200 px s paddingom 20, borderom 5 a marginom 16 pri `content-box`. */
export const contentBox: BoxMetrics = {
  content: { w: 200, h: 24 },
  padding: sides(20),
  border: sides(5),
  margin: sides(16),
  rect: { x: 16, y: 16, w: 250, h: 74 },
  sizing: "content-box",
}

/** Druhá karta tesne pod prvou: marginy 16 a 16 sa zlúčili do medzery 16 px. */
export const secondBox: BoxMetrics = {
  ...contentBox,
  rect: { x: 16, y: 106, w: 250, h: 74 },
}

/** Rovnaká karta pri `border-box`: celá šírka ostáva 200 px. */
export const borderBox: BoxMetrics = {
  ...contentBox,
  content: { w: 150, h: 24 },
  rect: { x: 16, y: 16, w: 200, h: 74 },
  sizing: "border-box",
}

/** Stavy panelu `BoxModel` v katalógu (spätné volania dodá klientsky obal). */
export const boxModelFixtures: {
  name: string
  props: Pick<BoxModelProps, "selector" | "boxes">
}[] = [
  { name: "content-box", props: { selector: ".karta", boxes: [contentBox] } },
  { name: "border-box", props: { selector: ".karta", boxes: [borderBox] } },
  {
    name: "kolaps marginov",
    props: { selector: ".karta", boxes: [contentBox, secondBox] },
  },
  { name: "žiadny prvok", props: { selector: ".chyba", boxes: [] } },
]
