/**
 * Pravidlá vnárania a poradia pre stavebnicu podľa HTML Living Standard
 * (modely obsahu prvkov a úrovne nadpisov). `chyba` porušuje štandard,
 * `rada` je odporúčanie.
 */

import type { Block } from "./builder"

/** Zistený problém na jednom bloku. */
export interface Issue {
  id: string
  tag: string
  level: "chyba" | "rada"
  message: string
}

const HEADING = /^h[1-6]$/
const SECTIONING = ["article", "aside", "nav", "section"]
/** Prvky, ktorých obsahom smie byť iba text a textové prvky. */
const PHRASING_ONLY = ["p", "span", "h1", "h2", "h3"]

type Check = (tag: string, ancestors: readonly string[]) => string | null

const inside = (ancestors: readonly string[], list: readonly string[]) =>
  [...ancestors].reverse().find((a) => list.includes(a))

const phrasing: Check = (tag, ancestors) => {
  const parent = inside(ancestors, PHRASING_ONLY)
  if (!parent || tag === "span") return null
  return `\`${tag}\` nesmie byť v \`${parent}\`: \`${parent}\` smie obsahovať iba text a textové prvky (napr. \`span\`).`
}

const headerFooter: Check = (tag, ancestors) => {
  if (tag !== "header" && tag !== "footer") return null
  const parent = inside(ancestors, ["header", "footer", "address"])
  return parent
    ? `\`${tag}\` nesmie byť vnorený do \`${parent}\`: obsah \`${parent}\` nesmie obsahovať \`header\` ani \`footer\`.`
    : null
}

const address: Check = (tag, ancestors) => {
  if (!ancestors.includes("address")) return null
  const banned = [...SECTIONING, "address"]
  return banned.includes(tag) || HEADING.test(tag)
    ? `\`${tag}\` nesmie byť v \`address\`: kontaktné údaje nesmú obsahovať nadpisy, sekcie ani ďalšie \`address\`.`
    : null
}

const main: Check = (tag, ancestors) => {
  if (tag !== "main") return null
  const parent = ancestors.find((a) => a !== "div")
  return parent
    ? `\`main\` nesmie byť v \`${parent}\`: nad \`main\` smie byť iba \`body\`, \`div\` alebo nepomenovaný \`form\`.`
    : null
}

const CHECKS = [phrasing, headerFooter, address, main]

interface Visit {
  block: Block
  ancestors: string[]
}

function walk(blocks: readonly Block[], ancestors: string[]): Visit[] {
  return blocks.flatMap((block) => [
    { block, ancestors },
    ...walk(block.children, [...ancestors, block.tag]),
  ])
}

const issue = (
  block: Block,
  message: string,
  level: Issue["level"] = "chyba"
): Issue => ({ id: block.id, tag: block.tag, level, message })

/** Druhý a ďalší `main`. */
function extraMains(visits: Visit[]): Issue[] {
  return visits
    .filter((v) => v.block.tag === "main")
    .slice(1)
    .map((v) =>
      issue(v.block, "Stránka smie mať iba jeden `main`; tento je navyše.")
    )
}

/** Úroveň nadpisu smie oproti predošlému stúpnuť najviac o 1. */
function headingOrder(visits: Visit[]): Issue[] {
  const out: Issue[] = []
  let last = 0
  for (const { block } of visits.filter((v) => HEADING.test(v.block.tag))) {
    const level = Number(block.tag[1])
    if (last && level > last + 1) {
      out.push(
        issue(
          block,
          `Po \`h${last}\` nasleduje \`${block.tag}\`: úroveň nadpisu smie stúpnuť najviac o 1.`
        )
      )
    }
    last = level
  }
  if (last && !visits.some((v) => v.block.tag === "h1")) {
    const first = visits.find((v) => HEADING.test(v.block.tag))!.block
    out.push(issue(first, "Stránke chýba nadpis úrovne 1 (`h1`).", "rada"))
  }
  return out
}

/** `article` a `section` bez nadpisu. */
function missingHeadings(visits: Visit[]): Issue[] {
  return visits
    .filter(({ block }) => ["article", "section"].includes(block.tag))
    .filter(
      ({ block }) =>
        !walk(block.children, []).some((v) => HEADING.test(v.block.tag))
    )
    .map(({ block }) =>
      issue(
        block,
        `\`${block.tag}\` by mal mať nadpis, ktorý pomenuje jeho tému.`,
        "rada"
      )
    )
}

/** Všetky problémy stromu, chyby pred radami. */
export function validateBlocks(blocks: readonly Block[]): Issue[] {
  const visits = walk(blocks, [])
  const nesting = visits.flatMap(({ block, ancestors }) =>
    CHECKS.flatMap((check) => {
      const message = check(block.tag, ancestors)
      return message ? [issue(block, message)] : []
    })
  )
  const all = [
    ...nesting,
    ...extraMains(visits),
    ...headingOrder(visits),
    ...missingHeadings(visits),
  ]
  return all.sort((a, b) => a.level.localeCompare(b.level))
}
