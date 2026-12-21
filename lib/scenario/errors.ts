/** Chyba v zápise scenára; správa vždy hovorí, ktorý krok a čo je zlé. */
export class ScenarioError extends Error {
  constructor(message: string) {
    super(`[scenár] ${message}`)
    this.name = "ScenarioError"
  }
}
