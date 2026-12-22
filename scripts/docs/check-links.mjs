// Kontrola relatívnych odkazov a kotiev v Markdown súboroch. Externé URL a trasy webu sa
// preskakujú; budúce dokumenty sa v texte píšu ako obyčajný text (bez odkazu).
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

/** Kotvy nadpisov tak, ako ich tvorí GitHub; opakovaný nadpis dostane príponu `-1`, `-2`. */
function anchorsOf(file) {
  const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "")
  const seen = new Map()
  return new Set(
    [...text.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)].map(([, heading]) => {
      const slug = heading
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}_ -]/gu, "")
        .replaceAll(" ", "-")
      const count = seen.get(slug) ?? 0
      seen.set(slug, count + 1)
      return count ? `${slug}-${count}` : slug
    })
  )
}

/** Popis chyby jedného odkazu zo súboru `file`, alebo `null`. */
function problem(file, target) {
  if (/^([a-z][a-z0-9+.-]*:|\/)/i.test(target)) return null // URL a „/cesta“ je trasa webu, nie súbor
  const [path, hash] = target.split("#").map((part) => decodeURI(part))
  const resolved = path ? resolve(dirname(file), path) : file
  if (!existsSync(resolved)) return "vedie na neexistujúci súbor"
  if (!hash || !resolved.endsWith(".md")) return null
  return anchorsOf(resolved).has(hash) ? null : "vedie na neexistujúcu kotvu"
}

/** Vráti zoznam chýb „súbor: odkaz“ pre neexistujúce relatívne ciele a kotvy. */
export function checkLinks(root = process.cwd()) {
  const rootFiles = ["README.md", "AGENTS.md", "app/fonts/README.md", "skills/webte-author/SKILL.md"].map((name) => join(root, name))
  const files = [...markdownIn(join(root, "docs")), ...rootFiles].filter(existsSync)
  return files.flatMap((file) => {
    const links = stripCode(readFileSync(file, "utf8")).matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)
    return [...links].flatMap(([, target]) => {
      const found = problem(file, target)
      return found ? [`${relative(root, file)}: odkaz „${target}“ ${found}`] : []
    })
  })
}
