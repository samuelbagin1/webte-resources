import type { SpecificityBoardProps } from "@/components/learn/specificity/specificity-board"

const element = "h1#header.title"
const base = [
  { selector: "h1", value: "black" },
  { selector: ".title", value: "red" },
  { selector: "#header", value: "blue" },
]

/** Stavy `SpecificityBoard` podľa lekcie 2.4. */
export const specificityFixtures: {
  name: string
  props: SpecificityBoardProps
}[] = [
  {
    name: "ID prebije triedu aj prvok",
    props: { property: "color", element, rules: base },
  },
  {
    name: "remíza, poradie sa dá zmeniť",
    props: {
      property: "color",
      element,
      reorderable: true,
      rules: [
        { selector: ".title", value: "red" },
        { selector: ".nadpis", value: "teal" },
      ],
    },
  },
  {
    name: "inline štýl a !important",
    props: {
      property: "color",
      element,
      rules: [
        ...base,
        { selector: "style", value: "green", inline: true },
        { selector: "h1", value: "purple !important" },
      ],
    },
  },
  {
    name: ":is, :not a :where",
    props: {
      property: "color",
      element,
      rules: [
        { selector: ":where(#header)", value: "gray" },
        { selector: "h1:not(.skryty)", value: "olive" },
        { selector: ":is(#header, h1)", value: "navy" },
      ],
    },
  },
]
