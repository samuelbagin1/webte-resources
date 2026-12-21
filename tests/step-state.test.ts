import { describe, expect, it } from "vitest"

import { formatStepHash, parseStepHash } from "@/lib/step/hash"
import {
  autoplayTick,
  clampIndex,
  isFirst,
  isLast,
  nextIndex,
  playStartIndex,
  prevIndex,
} from "@/lib/step/state"

describe("clampIndex", () => {
  it("orezáva do rozsahu", () => {
    expect(clampIndex(-3, 6)).toBe(0)
    expect(clampIndex(99, 6)).toBe(5)
    expect(clampIndex(2.7, 6)).toBe(2)
  })
  it("zvláda prázdny zoznam a NaN", () => {
    expect(clampIndex(3, 0)).toBe(0)
    expect(clampIndex(Number.NaN, 6)).toBe(0)
  })
})

describe("krajné kroky", () => {
  it("rozpozná prvý a posledný krok", () => {
    expect(isFirst(0)).toBe(true)
    expect(isFirst(1)).toBe(false)
    expect(isLast(5, 6)).toBe(true)
    expect(isLast(4, 6)).toBe(false)
    expect(isLast(0, 0)).toBe(true)
  })
  it("nextIndex a prevIndex neprejdú cez okraj", () => {
    expect(nextIndex(5, 6)).toBe(5)
    expect(nextIndex(2, 6)).toBe(3)
    expect(prevIndex(0, 6)).toBe(0)
    expect(prevIndex(3, 6)).toBe(2)
  })
})

describe("autoplay", () => {
  it("posúva a na poslednom kroku zastaví", () => {
    expect(autoplayTick(0, 3)).toEqual({ index: 1, playing: true })
    expect(autoplayTick(1, 3)).toEqual({ index: 2, playing: false })
  })
  it("na konci nič neposúva", () => {
    expect(autoplayTick(2, 3)).toEqual({ index: 2, playing: false })
  })
  it("po konci začína odznova", () => {
    expect(playStartIndex(5, 6)).toBe(0)
    expect(playStartIndex(2, 6)).toBe(2)
  })
})

describe("hash #krok-<scena>-<n>", () => {
  it("formátuje 1-based", () => {
    expect(formatStepHash("a", 0)).toBe("#krok-a-1")
    expect(formatStepHash("tabulka", 4)).toBe("#krok-tabulka-5")
  })
  it("číta späť 0-based", () => {
    expect(parseStepHash("#krok-a-3", "a", 6)).toBe(2)
    expect(parseStepHash("krok-a-1", "a", 6)).toBe(0)
  })
  it("odmietne cudziu scénu, zlý tvar a rozsah", () => {
    expect(parseStepHash("#krok-b-3", "a", 6)).toBeNull()
    expect(parseStepHash("#krok-a-0", "a", 6)).toBeNull()
    expect(parseStepHash("#krok-a-7", "a", 6)).toBeNull()
    expect(parseStepHash("#krok-a-x", "a", 6)).toBeNull()
    expect(parseStepHash("#krok-a-2x", "a", 6)).toBeNull()
    expect(parseStepHash("", "a", 6)).toBeNull()
  })
  it("scéna s pomlčkou nekoliduje", () => {
    expect(parseStepHash("#krok-box-model-2", "box-model", 4)).toBe(1)
    expect(parseStepHash("#krok-box-model-2", "box", 4)).toBeNull()
  })
})
