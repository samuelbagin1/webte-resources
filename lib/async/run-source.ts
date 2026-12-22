/**
 * Spustí zobrazený zdroj presne tak, ako je napísaný. Ukážka dostane vlastnú
 * `console` a podľa potreby náhradné `setTimeout` alebo `Worker`, aby sa dali
 * sledovať a ukončiť.
 */
export function runSource<T = void>(
  source: string,
  globals: Record<string, unknown>,
  returns = ""
): T {
  const body = returns ? `${source}\nreturn ${returns};` : source
  const run = new Function(...Object.keys(globals), body)
  return run(...Object.values(globals)) as T
}
