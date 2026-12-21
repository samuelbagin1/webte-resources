import { getContentTree } from "@/lib/content"
import { toSearchItems } from "@/lib/content/nav"

import { SearchCommand } from "./search-command"
import { ThemeToggle } from "./theme-toggle"

/** Vyhľadávanie a prepínač témy pre slot hlavičky (načíta zoznam lekcií na serveri). */
export function HeaderTools() {
  return (
    <>
      <SearchCommand items={toSearchItems(getContentTree())} />
      <ThemeToggle />
    </>
  )
}
