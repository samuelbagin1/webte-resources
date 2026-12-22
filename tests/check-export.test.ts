import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import { describe, expect, it } from "vitest"

import { checkExport } from "../scripts/export/check-export.mjs"

function exported(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "out-"))
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true })
    writeFileSync(join(root, name), text)
  }
  return root
}

describe("checkExport", () => {
  it("prijme adresy pod podadresárom, kotvy krokov a externé odkazy", () => {
    const root = exported({
      "index.html": `<a href="/web/css/#nadpis">a</a><a href="css/#krok-a-2">b</a>
        <a href="https://x.sk">c</a><script src="/web/app.js?v=1">"<a href='/zle'>"</script>`,
      "css/index.html": `<h2 id="nadpis">N</h2><a href="../">domov</a>`,
      "app.js": "",
      "font.woff2": "",
      "a.css": `@font-face{src:url("./font.woff2")}`,
      "llms.txt": `[CSS](/web/css/)`,
    })
    expect(checkExport(root, "/web").errors).toEqual([])
  })

  it("nahlási cestu mimo podadresára, chýbajúci súbor a chýbajúcu kotvu", () => {
    const root = exported({
      "index.html": `<a href="/css/">a</a><img src="/web/nic.png"><a href="#nic">c</a>`,
      "css/index.html": "",
    })
    const { errors } = checkExport(root, "/web")
    expect(errors).toHaveLength(3)
    expect(errors.join("\n")).toMatch(/mimo podadresára[\s\S]*neexistuje[\s\S]*kotva/)
  })
})
