// Kontrola relatívnych odkazov v Markdown súboroch. Externé URL a samotné kotvy sa preskakujú;
// budúce dokumenty sa v texte píšu ako obyčajný text (bez odkazu).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"

/** Rekurzívne zoznam `.md` súborov v priečinku. */
function markdownIn(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? markdownIn(path) : name.endsWith(".md") ? [path] : []
  })
}

/** Odstráni bloky kódu, aby sa v nich odkazy nehľadali. */
function stripCode(text) {
  return text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "")
}

/** Vráti zoznam chýb „súbor: odkaz“ pre neexistujúce relatívne ciele. */
export function checkLinks(root = process.cwd()) {
  const files = [...markdownIn(join(root, "docs")), join(root, "README.md"), join(root, "AGENTS.md")].filter(existsSync)
  const errors = []
  for (const file of files) {
    for (const [, target] of stripCode(readFileSync(file, "utf8")).matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) continue
      const path = decodeURI(target.split("#")[0])
      if (!path || path.startsWith("/")) continue // „/cesta“ je trasa webu, nie súbor
      const resolved = resolve(dirname(file), path)
      if (!existsSync(resolved)) errors.push(`${relative(root, file)}: odkaz „${target}“ vedie na neexistujúci súbor`)
    }
  }
  return errors
}
