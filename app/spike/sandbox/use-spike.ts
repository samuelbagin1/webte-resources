"use client"

import { useEffect, useState } from "react"

import { useSandbox } from "@/components/learn/sandbox/use-sandbox"
import type { Box, Change } from "@/lib/sandbox/protocol"

const BASE_CSS = ".karta { width: 200px; background: #bac5c9; color: #111f27 }"
const PATCHED_CSS =
  ".karta { width: 200px; padding: 20px; background: #bac5c9; color: #111f27 }"
const WATCH = { selector: ".karta", props: ["width", "padding-left"] }
const TW_CLASSES = "karta w-[200px] bg-loblolly-300"

const htmlFor = (tailwind: boolean) =>
  `<div class="${tailwind ? TW_CLASSES : "karta"}">Obsah</div><p class="poznamka">Poznámka</p>`

/** Stav a akcie demo stránky: každá akcia volá jednu správu sandboxu a uloží jej výsledok. */
export function useSpike() {
  const [tailwind, setTailwind] = useState(false)
  const sandbox = useSandbox({ tailwind })
  const { ready, client } = sandbox
  const [selector, setSelector] = useState(".karta")
  const [changes, setChanges] = useState<Change[] | null>(null)
  const [box, setBox] = useState<Box | null>(null)
  const [found, setFound] = useState<string | null>(null)
  const [clicked, setClicked] = useState<string | null>(null)
  const [size, setSize] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = (task: () => Promise<void>) =>
    task().then(
      () => setError(null),
      (e: Error) => setError(e.message)
    )

  useEffect(() => {
    if (!ready) return
    client
      .render(htmlFor(tailwind), tailwind ? "" : BASE_CSS, tailwind)
      .catch((e: Error) => setError(e.message))
    return client.on((ev) => {
      if (ev.type === "click") setClicked(ev.path)
      if (ev.type === "size") setSize(`${ev.w} × ${ev.h}`)
    })
  }, [ready, tailwind, client])

  const actions = {
    apply: () =>
      run(async () =>
        setChanges(
          tailwind
            ? await client.setClasses({ ".karta": `${TW_CLASSES} p-5` }, WATCH)
            : await client.patchCss(PATCHED_CSS, WATCH)
        )
      ),
    search: () =>
      run(async () => {
        const r = await client.query(selector)
        setFound(`${r.count} zhôd: ${r.paths.join(", ")}`)
      }),
    light: () =>
      run(async () => void (await client.highlight(selector, "target", 1500))),
    measure: () =>
      run(async () => setBox((await client.measure(selector))[0] ?? null)),
    toggleTailwind: () => setTailwind((t) => !t),
  }

  return {
    sandbox,
    tailwind,
    selector,
    setSelector,
    actions,
    state: { changes, box, found, clicked, size, error },
  }
}
