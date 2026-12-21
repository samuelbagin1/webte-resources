"use client"

import { useMemo, useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { domTree } from "@/lib/css/dom-tree"
import { matchPaths, sameMatches } from "@/lib/css/golf"

import { InlineText } from "../inline-text"
import { SelectorTree } from "../selector/selector-tree"

/** Výzva: text zadania a referenčný selektor (cieľ a hranica pre hviezdičku). */
export type GolfChallenge = { task: string; solution: string }

/** Props `SelectorGolf`. */
export type SelectorGolfProps = {
  /** HTML, nad ktorým sa selektory vyhodnocujú. */
  html: string
  challenges: readonly GolfChallenge[]
}

type Result = "solved" | "star"

/** `body` s HTML výzvy; na serveri `DOMParser` nie je. */
function useBody(html: string): Element | null {
  const client = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  return useMemo(
    () =>
      client
        ? new DOMParser().parseFromString(html, "text/html").body
        : null,
    [client, html]
  )
}

/** `null`, kým selektor nevyberá presne to, čo referenčný. */
function evaluate(
  body: Element | null,
  value: string,
  solution: string
): Result | null {
  const found = body && value ? matchPaths(body, value) : null
  if (!body || !found || !sameMatches(found, matchPaths(body, solution)!))
    return null
  return value.length <= solution.length ? "star" : "solved"
}

function status(
  selector: string,
  paths: string[] | null,
  result: Result | null
): string {
  if (!selector) return "Napíš selektor."
  if (!paths) return "Neplatný selektor. Skontroluj zátvorky, bodky a mriežky."
  const count = `Počet zhôd: ${paths.length}.`
  if (!result) return count
  return result === "star"
    ? `${count} Splnené s hviezdičkou za krátky selektor.`
    : `${count} Splnené. Kratší selektor dostane hviezdičku.`
}

/** Tlačidlá výziev s označením splnených. */
function Picker({
  count,
  current,
  done,
  onPick,
}: {
  count: number
  current: number
  done: Record<number, Result>
  onPick: (index: number) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {Array.from({ length: count }, (_, i) => (
        <Button
          key={i}
          type="button"
          size="sm"
          variant={i === current ? "default" : "outline"}
          aria-pressed={i === current}
          onClick={() => onPick(i)}
        >
          Výzva {i + 1}
          {done[i] && (done[i] === "star" ? " ★" : " ✓")}
          <span className="sr-only">
            {done[i] ? ", splnená" : ""}
            {done[i] === "star" ? " s hviezdičkou" : ""}
          </span>
        </Button>
      ))}
    </div>
  )
}

/**
 * Selektorový golf: zhody sa ukazujú v strome naživo, výzva je splnená pri
 * rovnakej množine prvkov ako referenčný selektor.
 */
export function SelectorGolf({ html, challenges }: SelectorGolfProps) {
  const body = useBody(html)
  const tree = useMemo(() => domTree(html), [html])
  const [current, setCurrent] = useState(0)
  const [inputs, setInputs] = useState<Record<number, string>>({})
  const [done, setDone] = useState<Record<number, Result>>({})

  const selector = (inputs[current] ?? "").trim()
  const { task, solution } = challenges[current]
  const paths = body && selector ? matchPaths(body, selector) : []

  function type(value: string) {
    setInputs((all) => ({ ...all, [current]: value }))
    const result = evaluate(body, value.trim(), solution)
    if (result)
      setDone((all) => ({
        ...all,
        [current]: all[current] === "star" ? "star" : result,
      }))
  }

  return (
    <section
      aria-label="Selektorový golf"
      className="my-4 flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <Picker
        count={challenges.length}
        current={current}
        done={done}
        onPick={setCurrent}
      />
      <p className="text-sm font-medium">
        <InlineText text={task} />
      </p>
      <Input
        aria-label={`Selektor pre výzvu ${current + 1}`}
        aria-invalid={paths === null}
        value={inputs[current] ?? ""}
        onChange={(e) => type(e.target.value)}
        placeholder="napr. ul li"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        className="font-mono"
      />
      <p aria-live="polite" className="text-sm">
        {status(selector, paths, evaluate(body, selector, solution))}
      </p>
      <SelectorTree
        nodes={tree}
        matched={paths ?? []}
        selected={null}
        onSelect={() => {}}
      />
    </section>
  )
}
