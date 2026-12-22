/** Prepojenie riadkov JSON a XML s rovnakými dátami podľa názvu kľúča. */

/** Indexy riadkov od 0, ktoré patria kľúču `key`. */
export function keyLines(json: string, xml: string, key: string): { json: number[]; xml: number[] } {
  const where = (text: string, test: (line: string) => boolean) =>
    text.split("\n").flatMap((line, i) => (test(line) ? [i] : []))
  return {
    json: where(json, (line) => line.includes(`"${key}":`)),
    xml: where(xml, (line) => line.includes(`<${key}>`) || line.includes(`</${key}>`)),
  }
}

/** Názvy kľúčov v poradí prvého výskytu. */
export function jsonKeys(json: string): string[] {
  return [...new Set([...json.matchAll(/"([\w-]+)":/g)].map((m) => m[1]))]
}
