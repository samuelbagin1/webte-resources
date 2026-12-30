import { cssPlayground } from "@/lib/scenario/playground"

const base = `@layer base {
  :root, :root *, :root *::before, :root *::after { box-sizing: content-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }
}`

const FARBY = { "#bfdbfe": "modrá", "#bbf7d0": "zelená", "#fde68a": "žltá", "#fecaca": "červená" }

const slider = (
  prop: string,
  min: number,
  max: number,
  tw: string
) => ({
  type: "slider" as const,
  selector: ".karta",
  prop,
  label: prop,
  min,
  max,
  tw,
})

/** Ihrisko: vlastnosti box modelu naraz; každá má v kóde vlastný riadok. */
export const ihrisko = cssPlayground({
  html: `<div class="karta">Karta</div>`,
  base,
  css: `.karta {
  box-sizing: content-box;
  width: 200px;
  height: 80px;
  padding: 20px;
  margin: 16px;
  border-width: 5px;
  border-style: solid;
  border-color: #1d4ed8;
  border-radius: 0px;
  background-color: #bfdbfe;
}`,
  tw: {
    ".karta":
      "box-content w-[200px] h-[80px] p-[20px] m-[16px] border-[5px] border-solid border-[#1d4ed8] rounded-[0px] bg-[#bfdbfe]",
  },
  overlay: "box",
  watch: { selector: ".karta", props: ["width", "height"] },
  explain:
    "`width` a `height` menia obsah, pri `border-box` celý box.\n\n`padding` a `border-width` box pri `content-box` zväčšia, pri `border-box` uberú z obsahu.\n\n`margin` iba odsunie box od okolia.\n\n`border-style`, `border-radius` a `background-color` menia vzhľad, rozmery nie. Lepšie ich vidno, keď vrstvy vypneš tlačidlami nad diagramom.",
  controls: [
    {
      type: "toggle",
      selector: ".karta",
      prop: "box-sizing",
      label: "box-sizing",
      options: [
        { value: "content-box", tw: "box-content" },
        { value: "border-box", tw: "box-border" },
      ],
    },
    slider("width", 120, 300, "w-[{value}]"),
    slider("height", 60, 160, "h-[{value}]"),
    slider("padding", 0, 40, "p-[{value}]"),
    slider("margin", 0, 40, "m-[{value}]"),
    slider("border-width", 0, 20, "border-[{value}]"),
    slider("border-radius", 0, 40, "rounded-[{value}]"),
    {
      type: "select",
      selector: ".karta",
      prop: "border-style",
      label: "border-style",
      options: ["solid", "dashed", "dotted", "double"].map((value) => ({ value, tw: `border-${value}` })),
    },
    {
      type: "select",
      selector: ".karta",
      prop: "background-color",
      label: "background-color",
      options: Object.entries(FARBY).map(([value, label]) => ({ value, label, tw: `bg-[${value}]` })),
    },
  ],
})
