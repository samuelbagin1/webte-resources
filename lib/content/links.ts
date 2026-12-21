/** Kontrola odkazov v zdroji lekcie. */

const CODE = /```[\s\S]*?```|`[^`\n]*`/g
const TARGET = /\]\(\s*([^)\s]+)|href=(?:"([^"]*)"|'([^']*)')/g
const BRACE = /[{}]|%7B|%7D/i

/**
 * Vráti ciele odkazov so zloženou zátvorkou. Markdown `{výraz}` v cieli odkazu
 * nevyhodnotí, takže taký odkaz v hotovom webe nikam nevedie. Kód sa preskočí.
 */
export function findBraceLinks(source: string): string[] {
  return [...source.replace(CODE, "").matchAll(TARGET)]
    .map((m) => m[1] ?? m[2] ?? m[3])
    .filter((target) => BRACE.test(target))
}
