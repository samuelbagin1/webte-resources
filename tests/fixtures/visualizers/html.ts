import { htmlScenario } from "@/lib/scenario/html"
import type { TagInfo } from "@/lib/scenario/tags"

/** Dvojkrokový HTML scenár pre katalóg. */
export const htmlSceneFixture = htmlScenario({
  steps: [
    {
      id: "div",
      title: "div",
      html: `<div id="nav">Odkazy</div>`,
      explain: "`div` nemá význam.",
    },
    {
      id: "nav",
      title: "nav",
      html: `<nav>Odkazy</nav>`,
      explain: "`nav` vytvorí orientačný bod `navigation`.",
    },
  ],
})

export const builderChallengeFixture = `<header><h1></h1></header>
<main><p></p></main>`

export const elementTreeFixture = {
  label: "Kostra dokumentu",
  html: `<html><head><title></title></head><body><p></p></body></html>`,
}

export const atlasFixture: TagInfo[] = [
  {
    name: "p",
    group: "Text",
    display: "block",
    categories: ["flow"],
    purpose: "Odsek textu.",
    demo: `<p>Lorem ipsum.</p>`,
  },
  {
    name: "br",
    group: "Text",
    display: "inline",
    categories: ["flow", "phrasing"],
    purpose: "Zalomenie riadku.",
    demo: `Riadok<br>ďalší`,
  },
]
