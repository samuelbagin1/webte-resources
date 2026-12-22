import type { RenderingInspection } from "@/lib/rendering/inspection"

export const renderingFixture: RenderingInspection = {
  nodes: [
    { depth: 0, label: "<div#ukazka>", display: "block", box: true },
    { depth: 1, label: '"Oznam"', box: true },
    { depth: 1, label: "<span>", display: "none", box: false },
    { depth: 2, label: '"Koncept"', box: false },
  ],
  rules: ["#ukazka { width: 140px; padding: 8px; background-color: #e0f2fe; color: #0c4a6e; }", "#ukazka span { display: none; }"],
  display: "block", visibility: "visible", opacity: "1",
  background: "rgb(224, 242, 254)", color: "rgb(12, 74, 110)", text: "Oznam",
  previewHeight: 50,
  padding: { top: 8, right: 8, bottom: 8, left: 8 },
  content: { w: 140, h: 18 },
  rect: { x: 8, y: 8, w: 156, h: 34 },
  tag: "div", role: null, label: null, expanded: null, ariaHidden: false,
  tabStop: false, path: "body > div:nth-child(1)",
}

export const disclosureFixture: RenderingInspection = {
  ...renderingFixture,
  nodes: [{ depth: 0, label: "<button#ukazka>", box: true }],
  tag: "button", display: "inline-block", tabStop: true, text: "☰",
  label: "Menu", expanded: "false",
}
