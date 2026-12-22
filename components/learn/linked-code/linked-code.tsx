"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import type { CodeLink, LinkedCodeData } from "@/lib/scenario/linked-code"

import { Explain } from "../explain"
import { CodeSide } from "./code-side"

const linkAt = (links: CodeLink[], side: "left" | "right") => (line: number) =>
  links.find((l) => l[side].includes(line))?.id

/**
 * Dva zápisy vedľa seba. Skupinu riadkov vyberie tlačidlo (aj z klávesnice)
 * alebo prechod myšou nad riadkom; vybrané riadky majú pruh a pozadie.
 */
export function LinkedCode({ data }: { data: LinkedCodeData }) {
  const [active, setActive] = useState(data.links[0].id)
  const link = data.links.find((l) => l.id === active)!
  return (
    <section aria-label={`${data.left.label} a ${data.right.label}`} className="my-4 flex min-w-0 flex-col gap-2">
      <div role="group" aria-label="Prepojené časti" className="flex flex-wrap gap-1.5">
        {data.links.map((l) => (
          <Button key={l.id} size="sm" variant={l.id === active ? "default" : "outline"} aria-pressed={l.id === active} onClick={() => setActive(l.id)} onFocus={() => setActive(l.id)}>
            {l.label}
          </Button>
        ))}
      </div>
      <Explain text={link.note} />
      <div className="grid min-w-0 gap-2 md:grid-cols-2">
        <CodeSide side={data.left} marked={link.left} linkOf={linkAt(data.links, "left")} onHover={setActive} />
        <CodeSide side={data.right} marked={link.right} linkOf={linkAt(data.links, "right")} onHover={setActive} />
      </div>
    </section>
  )
}
