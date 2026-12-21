import type { Control } from "@/lib/scenario/types"

/** Posuvník, prepínač a zoznam pre `PropertyControls`. */
export const controlsFixture: Control[] = [
  {
    type: "slider",
    selector: ".karta",
    prop: "padding",
    min: 0,
    max: 40,
    tw: "p-[{value}]",
  },
  {
    type: "toggle",
    selector: ".karta",
    prop: "box-sizing",
    options: ["content-box", "border-box"],
  },
  {
    type: "select",
    selector: ".rad",
    prop: "justify-content",
    options: ["flex-start", "center", "space-between"],
  },
]
