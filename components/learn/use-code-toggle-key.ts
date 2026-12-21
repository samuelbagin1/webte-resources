"use client"

import { useCodeTab } from "./code-panel/use-code-tab"
import { useSceneKey } from "./use-scene-key"

/**
 * Klávesa `T` prepne záložku kódu medzi CSS a Tailwind (platí pre všetky panely
 * na stránke). Bez záložky Tailwind nerobí nič. Vracia `ref` do scény.
 */
export function useCodeToggleKey(tabs: readonly string[]) {
  const [active, select] = useCodeTab(tabs)
  return useSceneKey<HTMLDivElement>("t", () => {
    if (tabs.includes("tailwind"))
      select(active === "tailwind" ? "css" : "tailwind")
  })
}
