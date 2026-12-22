"use client"

import { useLayoutEffect, useRef, type RefObject } from "react"

import { useReducedMotion } from "../use-reduced-motion"

const OPTIONS = { duration: 350, easing: "cubic-bezier(0.2, 0, 0, 1)" }

type Position = { x: number; y: number }

/** Nový prvok sa prelne, presunutý sa posunie z pôvodného miesta. */
function move(node: HTMLElement, at: Position, from?: Position) {
  if (typeof node.animate !== "function") return
  if (!from) node.animate([{ opacity: 0 }, { opacity: 1 }], OPTIONS)
  else if (from.x !== at.x || from.y !== at.y) {
    const transform = `translate(${from.x - at.x}px, ${from.y - at.y}px)`
    node.animate([{ transform }, { transform: "none" }], OPTIONS)
  }
}

/**
 * Po zmene `key` posunie prvky s `data-flip` z pôvodného miesta na nové
 * (iba `transform`), nové prvky prelne (`opacity`). Raz, bez opakovania;
 * pri obmedzenom pohybe nič neanimuje.
 */
export function useFlip(root: RefObject<HTMLElement | null>, key: unknown): void {
  const reduced = useReducedMotion()
  const last = useRef<Map<string, Position> | null>(null)

  useLayoutEffect(() => {
    const host = root.current
    if (!host) return
    const origin = host.getBoundingClientRect()
    // Skrytá záložka má nulové rozmery, z nej sa neanimuje.
    const before = origin.width ? last.current : null
    const positions = new Map<string, Position>()
    for (const node of host.querySelectorAll<HTMLElement>("[data-flip]")) {
      const box = node.getBoundingClientRect()
      const at = { x: box.left - origin.left, y: box.top - origin.top }
      positions.set(node.dataset.flip!, at)
      if (before && !reduced) move(node, at, before.get(node.dataset.flip!))
    }
    last.current = origin.width ? positions : null
  }, [root, key, reduced])
}
