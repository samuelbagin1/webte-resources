import { cssPlayground } from "@/lib/scenario/playground"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 14px/20px system-ui, sans-serif; }
  h1, p { margin: 0; }`

const pageBase = `@layer base {
  ${reset}
  .hlavicka, .navigacia, .obsah, .panel, .pata { padding: 6px 8px; border: 1px solid #1d4ed8; background-color: #dbeafe; }
}`

/** Viewport meta: tá istá stránka pri šírke telefónu a pri 980 px (simulácia). */
export const meta = cssPlayground({
  html: `<div class="stranka">
  <header class="hlavicka">Hlavička</header>
  <main class="obsah">Text stránky, ktorý má byť na telefóne čitateľný bez približovania.</main>
  <aside class="panel">Panel</aside>
</div>`,
  base: pageBase,
  css: `.stranka { display: grid; grid-template-columns: 1fr 250px; gap: 8px; }
@media (max-width: 599px) {
  .stranka { grid-template-columns: 1fr; }
}`,
  tw: { ".stranka": "grid grid-cols-[1fr_250px] gap-2 max-[600px]:grid-cols-[1fr]" },
  viewport: {
    width: 360,
    min: 320,
    max: 1000,
    height: 220,
    presets: [
      { label: "S meta tagom (360 px)", width: 360, screen: 360 },
      { label: "Bez meta tagu (980 px)", width: 980, screen: 360 },
    ],
  },
})
