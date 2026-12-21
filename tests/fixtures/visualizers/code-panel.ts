import type { CodePanelTab } from "@/components/learn/code-panel/code-panel"

/**
 * Malé `CodeVersions` pre `CodePanel`: riadok 1 je od začiatku, 2 pribudne
 * v kroku 1, 3 pribudne a v kroku 2 sa zmení, 4 sa zvýrazní v kroku 2.
 */
export const codePanelTabs: CodePanelTab[] = [
  {
    id: "css",
    code: {
      lines: [
        "table {",
        "  border-collapse: collapse;",
        "  width: 100%;",
        "  font-size: 14px;",
        "}",
      ],
      introducedAt: [0, 1, 1, 2, 0],
      changedAt: [[], [], [2], [], []],
      focusAt: [[0], [1], [2, 3]],
    },
  },
]

/** Kroky katalógu: každý ukazuje iné značky riadkov (pribudlo, zmenené, stlmené, fokus). */
export const codePanelSteps = [
  { name: "Krok 1: stlmené riadky, ktoré ešte nie sú", step: 0 },
  { name: "Krok 2: nový riadok", step: 1 },
  { name: "Krok 3: zmenený riadok a fokus", step: 2 },
  { name: "Hotovo", step: Number.POSITIVE_INFINITY },
]
