/**
 * Riadky kódu, na ktorých v ukážke záleží. Zhoda na riadku, ktorý otvára blok
 * (`… {`), označí celý blok až po `}` s rovnakým odsadením.
 */
export function markedLines(code: string, mark?: RegExp): boolean[] {
  let close: string | null = null
  return code.split("\n").map((line) => {
    if (close !== null) {
      if (line === close) close = null
      return true
    }
    if (!mark?.test(line)) return false
    if (line.endsWith("{")) close = `${/^\s*/.exec(line)![0]}}`
    return true
  })
}
