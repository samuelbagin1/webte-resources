import type { DomBlock, DomSnapshot } from "../../protocol"
import type { createDomLab } from "./dom-lab"
import type { ReadValues } from "./dom-snapshot"

type Capture = (read?: ReadValues) => DomSnapshot
type Output = DomSnapshot["console"][number]
const SOURCE = "webte-dom-lesson.js"

function program(blocks: DomBlock[]) {
  const lines = [
    "((__webte) => {",
    "document.currentScript.remove();",
    "const console = __webte.console;",
    "const domLab = __webte.domLab;",
    "try {",
  ]
  const sourceLines = new Map<number, number>()
  let line = 1
  for (const { code, after, displayLines, inspect } of blocks) {
    const expressions = Object.entries(inspect).map(([name, expression]) =>
      `[${JSON.stringify(name)}]: () => (${expression})`)
    lines.push(`__webte.begin(${line}, {${expressions.join(",")}});`)
    const rows = code.split("\n")
    rows.forEach((text, index) => {
      lines.push(text)
      sourceLines.set(lines.length, displayLines === undefined ? line + index : line)
    })
    line += displayLines ?? rows.length
    if (after) lines.push(";", ...after.split("\n"))
    lines.push(";__webte.end();")
  }
  lines.push("} catch (error) { __webte.fail(error); }", "})(document.currentScript.webte);")
  return { text: lines.join("\n") + `\n//# sourceURL=${SOURCE}`, sourceLines }
}

function scriptLine(error: unknown, sourceLines: Map<number, number>, fallback: number) {
  const stack = (error as Error | null)?.stack ?? ""
  for (const frame of stack.split("\n")) {
    const location = /:(\d+):\d+\)?$/.exec(frame)
    if (!location) continue
    const script = frame.slice(0, location.index)
    if (!script.endsWith(SOURCE) && !script.endsWith(document.URL)) continue
    const line = sourceLines.get(Number(location[1]))
    if (line) return line
  }
  return fallback
}

/** Prehrá úplné bloky v spoločnom rozsahu a zachytí snímku po každom z nich. */
export function runDom(blocks: DomBlock[], capture: Capture, domLab?: ReturnType<typeof createDomLab>["api"]) {
  const { text, sourceLines } = program(blocks)
  const output: Output[] = []
  let read: ReadValues = {}
  let line = 1
  let consoleStart = 0
  let error: DomSnapshot["error"]
  const snapshot = () => ({ ...capture(read), console: [...output], ...(consoleStart && { consoleStart }), ...(error && { error }) })
  let current = snapshot()
  let before = current

  const end = () => {
    before = current
    current = snapshot()
  }
  const api = {
    domLab,
    begin(start: number, values: ReadValues) {
      consoleStart = output.length
      line = start
      read = values
    },
    end,
    fail(reason: unknown) {
      const cause = reason as Partial<Error> | null
      error = {
        name: typeof cause?.name === "string" ? cause.name : "Error",
        message: typeof cause?.message === "string" ? cause.message : String(reason),
        line: scriptLine(reason, sourceLines, line),
      }
      end()
    },
    console: Object.fromEntries(["log", "info", "warn", "error", "debug"].map((level) =>
      [level, (...args: unknown[]) => output.push({
        level, args: args.map(String), line: scriptLine(new Error(), sourceLines, line),
      })])),
  }
  if (blocks.length) {
    const script = document.createElement("script") as HTMLScriptElement & { webte: typeof api }
    script.webte = api
    script.textContent = text
    document.head.appendChild(script)
    script.remove()
  }
  return { before, current, snapshot }
}
