"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const examples = [
  'const uzol = document.createElement("p");', 'uzol.textContent = "Nový odsek";',
  "document.body.appendChild(uzol);", "uzol.remove();",
]

/** Ovládanie povolenej podmnožiny príkazov, ktoré vykoná iframe. */
export function DomConsole({ run }: { run: (source: string) => Promise<void> }) {
  const id = useId()
  const [source, setSource] = useState(examples[0])
  const [status, setStatus] = useState("")
  const [pending, setPending] = useState(false)
  return (
    <section data-user-input aria-label="Mini konzola" className="min-w-0 space-y-2 rounded-lg border p-2">
      <h3 className="text-sm font-medium">Mini konzola</h3>
      <form className="space-y-1" onSubmit={(event) => {
        event.preventDefault()
        setPending(true)
        setStatus("")
        void run(source).then(() => setStatus("Príkaz vykonaný."))
          .catch((error: unknown) => setStatus(error instanceof Error ? error.message : "Príkaz zlyhal."))
          .finally(() => setPending(false))
      }}>
        <label className="block text-xs" htmlFor={id}>Jeden príkaz DOM</label>
        <div className="flex min-w-0 gap-1">
          <Input id={id} value={source} maxLength={2048} className="min-w-0 font-mono"
            onChange={(event) => setSource(event.target.value)} />
          <Button type="submit" size="sm" disabled={pending || !source.trim()}>Spusti</Button>
        </div>
        <p role="status" className="text-xs wrap-anywhere">{status}</p>
      </form>
      <ul role="list" aria-label="Podporované tvary príkazov" className="space-y-1">
        {examples.map((example) => <li key={example}>
          <Button type="button" variant="outline" size="sm" className="h-auto max-w-full justify-start text-left font-mono text-xs whitespace-normal wrap-anywhere"
            onClick={() => setSource(example)}>{example}</Button>
        </li>)}
      </ul>
    </section>
  )
}
