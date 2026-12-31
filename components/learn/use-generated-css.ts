"use client"

import { useEffect, useState } from "react"

import { useSandbox } from "./sandbox/use-sandbox"

/**
 * Vykreslí `html` v pomocnom iframe s Tailwindom a prečíta vygenerované CSS.
 * `css` je `null`, kým sa neprečíta.
 */
export function useGeneratedCss(html: string) {
  const sandbox = useSandbox({ tailwind: true })
  const { client, ready, generation } = sandbox
  const [css, setCss] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!ready) return
    let alive = true
    async function read() {
      await client.render(html, "body { padding: 12px; }", true)
      // `setClasses` počká, kým Tailwind vygeneruje štýly.
      await client.setClasses({})
      const text = await client.utilities()
      if (alive) setCss(text)
    }
    read().catch((e: Error) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [client, ready, generation, html])

  return { sandbox, css, error }
}
