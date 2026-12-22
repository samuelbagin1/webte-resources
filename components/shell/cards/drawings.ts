/**
 * Čiarové kresby na kartách lekcií: cesty SVG v poli 96 × 56. Kľúč je
 * `kapitola/lekcia`. Lekcia bez záznamu dostane ikonu svojej kapitoly.
 */
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`
const dot = (x: number, y: number, r = 3) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
const row = (x: number, y: number, w: number) => `M${x} ${y}h${w}`
const path = (...parts: string[]) => parts.join("")

/** Strom s koreňom a dvoma vetvami. */
const TREE = path(box(40, 6, 16, 10), "M48 16v8M24 34v-10h48v10", box(16, 34, 16, 10), box(64, 34, 16, 10))

export const DRAWINGS: Record<string, string> = {
  "uvod/ako-funguje-web": path(box(10, 14, 22, 28), box(64, 14, 22, 28), "M36 22h22l-5-4M60 34H38l5 4"),
  "html/kostra": path(box(24, 6, 48, 44), box(30, 12, 36, 8), box(30, 24, 36, 20)),
  "html/semantika": path(box(20, 6, 56, 9), box(20, 19, 14, 22), box(38, 19, 38, 22), box(20, 45, 56, 6)),
  "html/atlas-tagov": "M36 16L22 28l14 12M60 16l14 12-14 12M54 12L42 44",
  "css/anatomia": path("M30 8c-6 0-6 4-6 8v4c0 4-2 8-6 8 4 0 6 4 6 8v4c0 4 0 8 6 8", "M66 8c6 0 6 4 6 8v4c0 4 2 8 6 8-4 0-6 4-6 8v4c0 4 0 8-6 8", row(36, 22, 24), row(36, 34, 18)),
  "css/selektory": path(box(14, 10, 26, 14), box(56, 10, 26, 14), box(14, 32, 26, 14), "M58 30l18 8-8 2-4 8z"),
  "css/dedicnost": path(box(36, 4, 24, 12), "M48 16v6", box(36, 22, 24, 12), "M48 34v6", box(36, 40, 24, 12), "M68 10v34l-4-5M68 44l4-5"),
  "css/specificita": path(box(20, 28, 14, 20), box(41, 18, 14, 30), box(62, 8, 14, 40), row(14, 48, 68)),
  "css/box-model": path(box(14, 4, 68, 48), box(24, 11, 48, 34), box(34, 18, 28, 20)),
  "css/text": "M20 44L33 12l13 32M25 34h16M54 16h24M54 26h24M54 36h18",
  "css/tabulka": path(box(18, 8, 60, 40), row(18, 20, 60), row(18, 34, 60), "M38 8v40M58 8v40"),
  "css/layout": path(box(12, 6, 72, 44), row(12, 18, 72), "M32 18v32", box(40, 26, 36, 16)),
  "css/flexbox": path(box(10, 12, 76, 32), box(16, 18, 16, 20), box(36, 18, 28, 20), box(68, 18, 12, 20)),
  "css/grid": path(box(20, 6, 26, 20), box(50, 6, 26, 20), box(20, 30, 56, 20)),
  "dom/od-html-k-pixelom": path(box(10, 18, 18, 20), box(68, 18, 18, 20), dot(48, 28, 8), "M31 28h7M58 28h7"),
  "dom/co-je-dom": TREE,
  "dom/navigacia": path(TREE, "M36 39h24M56 35l4 4-4 4"),
  "dom/hierarchia": path(box(24, 4, 48, 11), box(30, 23, 36, 11), box(36, 42, 24, 11), "M48 15v8M48 34v8"),
  "dom/hladanie": path(dot(42, 24, 16), "M54 36l16 14", row(34, 24, 16)),
  "dom/tvorba": path(box(18, 10, 40, 36), row(26, 22, 24), row(26, 34, 16), "M72 20v16M64 28h16"),
  "dom/udalosti": path("M40 20l26 11-12 3-6 12z", "M40 6v6M26 20h6M30 10l4 4M52 10l-4 4"),
  "dom/memory-leaks": path(dot(22, 28, 9), dot(52, 14, 9), dot(52, 42, 9), "M31 24l12-6M31 32l12 6M52 23v10", box(72, 22, 12, 12)),
  "javascript/kopie": path(box(22, 8, 32, 32), box(42, 18, 32, 32)),
  "javascript/scope": path(box(14, 4, 68, 48), box(24, 14, 48, 32), box(34, 24, 28, 16), dot(48, 32, 2)),
  "javascript/event-loop": path("M66 28a18 18 0 1 1-6-13M60 6v10H50", box(74, 22, 12, 12), box(10, 22, 12, 12)),
  "javascript/promise-async": path(dot(18, 28, 6), "M24 28h14c8 0 8-14 16-14h14M38 28c8 0 8 14 16 14h14", dot(74, 14, 6), dot(74, 42, 6)),
  "javascript/fetch": path(box(12, 16, 20, 24), box(64, 16, 20, 24), "M36 22h24l-5-4M60 34H36l5 4"),
  "javascript/uloziska": path("M28 14c0-10 40-10 40 0s-40 10-40 0v28c0 10 40 10 40 0V14", "M28 28c0 10 40 10 40 0"),
  "grafika/svg-vs-canvas": path(dot(28, 28, 16), box(54, 14, 28, 28), "M54 28h28M68 14v28"),
  "grafika/kreslime-na-canvas": path(box(14, 6, 68, 44), "M22 40c10-30 20-30 26-12s14 14 26-12", dot(22, 40, 2), dot(74, 16, 2)),
}
