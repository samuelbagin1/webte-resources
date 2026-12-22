import { execFileSync, spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { afterEach, beforeEach, describe, expect, it } from "vitest"

let root: string
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "content-"))
  mkdirSync(join(root, "02-css"))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const run = (script: string, args: string[]) =>
  spawnSync("node", [`scripts/${script}`, ...args, "--root", root], {
    encoding: "utf8",
  })
const scaffold = (...args: string[]) => run("new-lesson.mjs", args)
const check = () => run("check-content.mjs", [])
const file = (name: string) => join(root, "02-css", name)
const write = (name: string, text: string) => writeFileSync(file(name), text)
const mdx = (title: string, body = "") =>
  `---\ntitle: ${title}\ndescription: Popis\n---\n\n${body}`

describe("npm run new", () => {
  it("vytvorí lekciu a steps, ktoré prejdú content:check", () => {
    const made = scaffold("css", "11-animacie", 'Animácie: "prvé"')
    expect(made.status, made.stderr).toBe(0)
    expect(readFileSync(file("11-animacie.mdx"), "utf8")).toContain("<Scene")
    expect(readFileSync(file("11-animacie.mdx"), "utf8")).toContain('<Quiz id="animacie"')
    expect(existsSync(file("11-animacie.steps.ts"))).toBe(true)
    const result = check()
    expect(result.status, result.stderr).toBe(0)
    expect(result.stderr).not.toContain("upozornenie")
  })

  it("bez čísla v názve doplní ďalšie v poradí", () => {
    write("03-prva.mdx", mdx("Prvá"))
    expect(scaffold("02-css", "flex-wrap", "Flex wrap").status).toBe(0)
    expect(existsSync(file("04-flex-wrap.mdx"))).toBe(true)
  })

  it.each([
    ["ten istý súbor", "11-animacie"],
    ["rovnaké číslo", "11-ine"],
    ["rovnaký slug", "12-animacie"],
    ["zlý názov", "Animácie"],
  ])("odmietne: %s, a nič neprepíše", (_, name) => {
    write("11-animacie.mdx", mdx("Pôvodná"))
    expect(scaffold("css", name, "Nová").status).toBe(1)
    expect(readFileSync(file("11-animacie.mdx"), "utf8")).toContain("Pôvodná")
  })

  it("neprepíše osamotený .steps.ts", () => {
    write("11-animacie.steps.ts", "// moje")
    expect(scaffold("css", "11-animacie", "A").status).toBe(1)
    expect(readFileSync(file("11-animacie.steps.ts"), "utf8")).toBe("// moje")
  })

  it("neznáma kapitola je chyba", () => {
    expect(scaffold("grid", "01-a", "A").status).toBe(1)
  })
})

describe("npm run content:check", () => {
  const failure = () => {
    const result = check()
    expect(result.status).toBe(1)
    return result.stderr
  }

  it("repozitárový obsah je v poriadku", () => {
    execFileSync("node", ["scripts/check-content.mjs"], { stdio: "pipe" })
  })

  it("odmietne GFM tabuľky mimo ukážok kódu", () => {
    const table = "| Hodnota | Uzol |\n| :--- | ---: |\n| 1 | Element |"
    write("01-a.mdx", mdx("A", `~~~md\n${table}\n~~~\n\n${table}`))
    expect(failure().match(/GFM tabuľky/g)).toHaveLength(1)
    write("01-a.mdx", mdx("A", `~~~md\n${table}\n~~~\n\n<table><tbody><tr><th scope="row">Uzol</th></tr></tbody></table>`))
    expect(check().status).toBe(0)
  })

  it("frontmatter", () => {
    write("01-a.mdx", "---\ntitle: A\n---\n")
    expect(failure()).toContain("description")
  })

  it("duplicitné číslo, slug a neplatný názov", () => {
    write("01-a.mdx", mdx("A"))
    write("01-b.mdx", mdx("B"))
    write("02-a.mdx", mdx("A2"))
    write("zly nazov.mdx", mdx("C"))
    mkdirSync(join(root, "02-ine"))
    const errors = failure()
    expect(errors).toContain("číslo 01")
    expect(errors).toContain("slug „a“")
    expect(errors).toContain("zly nazov.mdx")
    expect(errors).toContain("číslo 02")
  })

  it("chybný scenár", () => {
    write("01-a.mdx", mdx("A"))
    write(
      "01-a.steps.ts",
      `import { cssScenario } from "@/lib/scenario/css"
export const x = cssScenario({ html: "<p></p>", steps: [] })`
    )
    expect(failure()).toContain("nemá žiadne kroky")
  })

  it("odmietne domLab v zobrazenom kóde aj pri inej vykonateľnej verzii", () => {
    write("01-a.mdx", mdx("A"))
    const steps = (code: string) => `import { domScenario } from "@/lib/scenario/dom"
export const x = domScenario({ html: "<p>text</p>", lab: "markup", steps: [
  { id: "a", title: "A", explain: "x", code: ${JSON.stringify(code)},
    execution: "const uzol = document.body;", after: "domLab.prototype(uzol);" },
] })`
    write("01-a.steps.ts", steps("domLab.prototype(document.body);"))
    expect(failure()).toContain("domLab patrí iba do skrytého merania")
    write("01-a.steps.ts", steps("Object.getPrototypeOf(document.body);"))
    expect(check().status).toBe(0)
  })

  it("krok bez Tailwind tried, chybný kvíz, odkaz a import", () => {
    write(
      "01-a.mdx",
      mdx(
        "A",
        'import { x } from "./chyba.steps"\n\n[z]({url})\n\n<Scene id="a" />\n<Scene id="a" />'
      )
    )
    write(
      "01-a.steps.ts",
      `import { cssScenario } from "@/lib/scenario/css"
export const x = cssScenario({ html: "<p>a</p>", steps: [
  { id: "a", title: "A", explain: "x", css: "p { color: red; }", tw: { p: "text-[red]" } },
  { id: "b", title: "B", explain: "y", css: "p { margin: 0; }" },
] })
export const kviz = [{ question: "?", options: ["a", "b"], answer: 2 }]`
    )
    const errors = failure()
    expect(errors).toContain("krok „b“")
    expect(errors).toContain("kviz")
    expect(errors).toContain("{url}")
    expect(errors).toContain("./chyba.steps")
    expect(errors).toContain("Scene id")
  })
})

describe("content:check a trace", () => {
  const steps = (verify: string) => `import { traceScenario } from "@/lib/scenario/trace"
import { memoryView } from "@/lib/scenario/trace-memory"
import { verifyConsole } from "@/lib/scenario/trace-verify"
export const scena = traceScenario({
  view: memoryView,
  ${verify}
  code: "console.log(1);",
  steps: [{ id: "a", title: "A", explain: "B.", lines: [1], state: memoryView.empty, log: [{ line: 1, text: "1" }] }],
})`

  it.each([
    ["bez verify", "", 1],
    ["s verify", "verify: verifyConsole,", 0],
  ])("trace %s", (_, verify, status) => {
    write("01-trace.mdx", mdx("Trace"))
    write("01-trace.steps.ts", steps(verify))
    const result = check()
    expect(result.status, result.stderr).toBe(status)
    if (status) expect(result.stderr).toContain("trace nemá verify")
  })
})

describe("content:check asynchrónnych exportov", () => {
  it("rozdielne výpisy zápisov a chybné poradie v predpovedi sú chyby", () => {
    write("01-async.mdx", mdx("Async"))
    write(
      "01-async.steps.ts",
      `import { linkedCode } from "@/lib/scenario/linked-code"
import { orderQuestion } from "@/lib/scenario/order-question"
import { traceScenario } from "@/lib/scenario/trace"
import { memoryView } from "@/lib/scenario/trace-memory"
import { verifyConsole } from "@/lib/scenario/trace-verify"
export const rozdiel = linkedCode({
  left: { label: "L", code: "console.log(1)" },
  right: { label: "P", code: "console.log(2)" },
  links: [{ id: "a", label: "a", left: [1], right: [1], note: "n" }],
})
const scenario = traceScenario({
  view: memoryView,
  verify: verifyConsole,
  code: "console.log(1);",
  steps: [{ id: "a", title: "A", explain: "B.", lines: [1], state: memoryView.empty, log: [{ line: 1, text: "1" }] }],
})
const order = orderQuestion({ items: [{ id: "a", label: "2" }, { id: "b", label: "1" }], answer: ["a", "b"], explain: "x" })
export const uryvky = [{ id: "prvy", label: "Prvý", scenario, order }]`
    )
    const errors = check().stderr
    expect(errors).toContain("výpisy sa líšia: [1] a [2]")
    expect(errors).toContain("úryvok „prvy“: poradie [2 1], beh dal [1]")
  })
})
