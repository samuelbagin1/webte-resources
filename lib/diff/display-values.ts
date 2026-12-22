const isDataUrl = (value: string) => /^"?data:/i.test(value)

function firstDifference(before: string, after: string) {
  let index = 0
  while (index < before.length && before[index] === after[index]) index++
  return index
}

function shorten(value: string, difference: number) {
  if (!isDataUrl(value) || value.length <= 60) return value
  const head = value.indexOf(",") + 1
  const prefix = Math.min(head || 16, 24)
  const start = Math.min(Math.max(prefix, difference - 5), value.length)
  const end = Math.min(value.length, Math.max(start + 14, difference + 1))
  return value.slice(0, prefix) +
    (start > prefix ? "…" : "") +
    value.slice(start, end) +
    (end < value.length ? "…" : "") +
    (value.startsWith('"') && end < value.length ? '"' : "")
}

/** Skráti iba zobrazenie data URL a pri dvojici ponechá prvý odlišný znak. */
export function displayChangeValues(before: string, after: string) {
  const difference = isDataUrl(before) && isDataUrl(after) && before !== after
    ? firstDifference(before, after)
    : 0
  const values = [before, after].map((value) =>
    shorten(value, difference || value.length - 14)
  )
  // Pri URL líšiacich sa iba dĺžkou označí koniec kratšej hodnoty.
  return values[0] === values[1] && before !== after
    ? [`${values[0]} (${before.length})`, `${values[1]} (${after.length})`]
    : values
}
