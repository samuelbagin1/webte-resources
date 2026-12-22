import { getContentTree, getGlossary } from "@/lib/content"
import { toSearchItems } from "@/lib/content/nav"

import { SearchCommand } from "./search-command"
import { ThemeToggle } from "./theme-toggle"

/** Vyhľadávanie a prepínač témy pre slot hlavičky (zoznam lekcií a pojmov načíta na serveri). */
export function HeaderTools() {
  return (
    <>
      <SearchCommand items={toSearchItems(getContentTree())} terms={getGlossary().map((entry) => entry.term)} />
      <ThemeToggle />
    </>
  )
}
