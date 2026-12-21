import { cssPlayground } from "@/lib/scenario/playground"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }`

const listaBase = `@layer base {
  ${reset}
  .lista { height: 200px; background-color: #f3f4f6; border: 1px solid #6b7280; }
  .polozka { padding: 4px 10px; background-color: #bfdbfe; border: 1px solid #1d4ed8; }
}`

export const ihrisko = cssPlayground({
  html: `<div class="lista">
  <div class="polozka">1</div>
  <div class="polozka b">2 (vybraná)</div>
  <div class="polozka">3</div>
  <div class="polozka">4</div>
  <div class="polozka">5</div>
  <div class="polozka">6</div>
  <div class="polozka">7</div>
</div>`,
  base: listaBase,
  css: `.lista { display: flex; gap: 8px; }
.polozka { width: 80px; }`,
  tw: { ".lista": "flex gap-2", ".polozka": "w-[80px]" },
  overlay: "flex",
  container: ".lista",
  viewport: { width: 500, min: 240, max: 800, height: 220 },
  counters: [{ label: "Položky", selector: ".polozka", initial: 4 }],
  controls: [
    {
      type: "toggle",
      selector: ".lista",
      prop: "flex-direction",
      options: [
        { value: "row", tw: "flex-row" },
        { value: "column", tw: "flex-col" },
        { value: "row-reverse", tw: "flex-row-reverse" },
        { value: "column-reverse", tw: "flex-col-reverse" },
      ],
    },
    {
      type: "toggle",
      selector: ".lista",
      prop: "flex-wrap",
      options: [
        { value: "nowrap", tw: "flex-nowrap" },
        { value: "wrap", tw: "flex-wrap" },
      ],
    },
    {
      type: "select",
      selector: ".lista",
      prop: "justify-content",
      options: [
        { value: "flex-start", tw: "justify-start" },
        { value: "center", tw: "justify-center" },
        { value: "flex-end", tw: "justify-end" },
        { value: "space-between", tw: "justify-between" },
        { value: "space-around", tw: "justify-around" },
        { value: "space-evenly", tw: "justify-evenly" },
      ],
    },
    {
      type: "select",
      selector: ".lista",
      prop: "align-items",
      options: [
        { value: "stretch", tw: "items-stretch" },
        { value: "flex-start", tw: "items-start" },
        { value: "center", tw: "items-center" },
        { value: "flex-end", tw: "items-end" },
        { value: "baseline", tw: "items-baseline" },
      ],
    },
    {
      type: "slider",
      selector: ".lista",
      prop: "gap",
      min: 0,
      max: 40,
      tw: "gap-[{value}]",
    },
    {
      type: "slider",
      selector: ".b",
      prop: "flex-grow",
      min: 0,
      max: 4,
      unit: "",
      initial: 0,
      tw: "grow-[{value}]",
      label: ".b flex-grow",
    },
    {
      type: "slider",
      selector: ".b",
      prop: "order",
      min: -1,
      max: 1,
      unit: "",
      initial: 0,
      tw: "order-[{value}]",
      label: ".b order",
    },
  ],
  watch: { selector: ".polozka", props: ["width", "height"] },
})
