/**
 * Spustí zobrazený zdroj presne tak, ako je napísaný. Ukážka dostane vlastnú
 * `console` a podľa potreby náhradné `setTimeout` alebo `Worker`, aby sa dali
 * sledovať a ukončiť. `create` určuje, v ktorom globálnom objekte kód beží
 * (napríklad `Function` skrytého iframe).
 */
export function runSource<T = void>(
  source: string,
  globals: Record<string, unknown>,
  returns = "",
  create: FunctionConstructor = Function
): T {
  const body = returns ? `${source}\nreturn ${returns};` : source
  const run = new create(...Object.keys(globals), body)
  return run(...Object.values(globals)) as T
}
