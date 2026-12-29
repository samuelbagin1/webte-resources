// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react"
import { StrictMode, useState } from "react"
import { afterEach, describe, expect, it } from "vitest"

import { useStepHash } from "@/components/learn/step-player/use-step-hash"

function useScene(scene: string) {
  const [index, setIndex] = useState(0)
  useStepHash({ scene, count: 4, index, onIndex: setIndex })
  return { index, setIndex }
}

const open = (scene: string) => renderHook(() => useScene(scene), { wrapper: StrictMode })

afterEach(() => {
  cleanup()
  window.location.hash = ""
})

describe("useStepHash v Strict Mode", () => {
  it("po pripojení neprepíše odkaz na inú scénu", () => {
    window.location.hash = "#krok-a-cookie-2"
    open("b")
    expect(window.location.hash).toBe("#krok-a-cookie-2")
  })

  it("načíta svoj krok a zapíše až jeho zmenu", () => {
    window.location.hash = "#krok-b-3"
    const { result } = open("b")
    expect(result.current.index).toBe(2)
    expect(window.location.hash).toBe("#krok-b-3")
    act(() => result.current.setIndex(0))
    expect(window.location.hash).toBe("#krok-b-1")
  })
})
