import { canvasScenario } from "@/lib/scenario/canvas"

/** Nenakreslená cesta s oblúkom: čiarkované úseky, pero a uhlomer. */
export const unpaintedCode = `const ctx =
  document.querySelector("canvas")
    .getContext("2d");
ctx.moveTo(150, 100);
ctx.arc(150, 100, 60, 0, Math.PI);`

/** Krátka scéna s úchytmi gradientu. */
export const canvasFixture = canvasScenario({
  code: `const ctx =
  document.querySelector("canvas")
    .getContext("2d");
const g = ctx.createLinearGradient(
  {{x0}}, 100, {{x1}}, 100);
g.addColorStop(0, "gold");
g.addColorStop(1, "teal");
ctx.fillStyle = g;
ctx.fillRect(20, 60, 260, 80);`,
  params: {
    x0: { type: "number", label: "x0", value: 20, min: 0, max: 300 },
    x1: { type: "number", label: "x1", value: 280, min: 0, max: 300 },
    y: { type: "number", label: "y", value: 100, min: 0, max: 200 },
  },
  steps: [
    { id: "prechod", title: "Gradient", lines: [1, 2, 3, 4, 5], explain: "Os prechodu určujú dva body." },
    { id: "vypln", title: "Výplň", lines: [6, 7, 8, 9], explain: "`fillRect` vyplní obdĺžnik." },
  ],
})

/** Jeden krok pre voľné skúšanie. */
export const playgroundFixture = canvasScenario({
  code: `const ctx =
  document.querySelector("canvas")
    .getContext("2d");
ctx.fillRect({{x}}, 60, 80, 80);`,
  params: { x: { type: "number", label: "x", value: 40, min: 0, max: 220 } },
  steps: [{ id: "a", title: "Štvorec", lines: [4], explain: "Štvorec so stranou 80." }],
})

/** HTML a kód pre dve plochy. */
export const compareFixture = {
  svg: { html: `<svg width="400" height="240"><circle cx="100" cy="120" r="60" /></svg>`, code: "" },
  canvas: {
    html: `<canvas width="400" height="240"></canvas>`,
    code: `const ctx = document.querySelector("canvas").getContext("2d");
ctx.arc(100, 120, 60, 0, 2 * Math.PI);
ctx.fill();`,
  },
}
