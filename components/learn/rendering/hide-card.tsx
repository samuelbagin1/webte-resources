"use client"

import {
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from "react"

import { Button } from "@/components/ui/button"
import {
  clickNote,
  HIDE_WAYS,
  hideCss,
  hideHtml,
  hideReader,
  hideTailwind,
  type HideId,
} from "@/lib/css/hide-ways"

import { DemoCard } from "../demo-card"
import { HideTable } from "./hide-table"

const STYLES: Partial<Record<HideId, CSSProperties>> = {
  display: { display: "none" },
  visibility: { visibility: "hidden" },
  opacity: { opacity: 0 },
}

const button =
  "h-10 rounded border border-[#1d4ed8] bg-[#bfdbfe] px-3 focus:outline-3 focus:outline-offset-2 focus:outline-[#b45309]"

type LiveNotesProps = { clicked: string; focused: string; reader: string }

/** Čo sa stalo po kliku, po Tabe a čo povie čítačka. */
function LiveNotes({ clicked, focused, reader }: LiveNotesProps) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm [&_dt]:text-muted-foreground">
      <dt>Klik</dt>
      <dd aria-live="polite" data-note="click">
        {clicked}
      </dd>
      <dt>Tab</dt>
      <dd aria-live="polite" data-note="tab">
        {focused}
      </dd>
      <dt>Čítačka povie</dt>
      <dd data-note="reader">{reader}</dd>
    </dl>
  )
}

type ButtonRef = RefObject<HTMLButtonElement | null>

/** Posunie skutočný fokus na ďalšie tlačidlo, ktoré ho prijme, a povie, kto ho dostal. */
function useTab(save: ButtonRef, cancel: ButtonRef, seen: boolean) {
  const last = useRef<HTMLButtonElement>(null)
  const [focused, setFocused] = useState("Zatiaľ nikde.")
  const tab = () => {
    const from = last.current === save.current ? 1 : 0
    // Skrytý prvok `focus()` odmietne, vtedy skúsi ďalší v poradí.
    const next = [save.current, cancel.current].slice(from).find((el) => {
      el?.focus({ preventScroll: true })
      return el && document.activeElement === el
    })
    last.current = next ?? null
    const name = next === save.current ? "Uložiť" : "Zrušiť"
    const unseen = next === save.current && !seen
    setFocused(`Fokus dostalo ${name}${unseen ? ", hoci ho nevidno" : ""}.`)
  }
  return [focused, tab] as const
}

/** Skutočné tlačidlá so zvoleným skrytím; o kliku a fokuse rozhodne prehliadač. */
function LiveButtons({
  id,
  facts,
}: Pick<(typeof HIDE_WAYS)[number], "id" | "facts">) {
  const save = useRef<HTMLButtonElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const clicks = useRef(0)
  const [clicked, setClicked] = useState("Klikni na miesto tlačidla Uložiť.")
  const [focused, tab] = useTab(save, cancel, facts[0])

  const onClick = (event: MouseEvent) => {
    const target = save.current?.contains(event.target as Node)
      ? "save"
      : cancel.current?.contains(event.target as Node)
        ? "cancel"
        : "page"
    if (target === "save") clicks.current++
    setClicked(clickNote(id, target, clicks.current))
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        role="group"
        aria-label="Živá ukážka tlačidiel"
        onClick={onClick}
        className="relative flex gap-2 rounded-lg border bg-white p-6 text-sm text-black"
      >
        {!facts[0] && facts[1] && (
          <span
            aria-hidden="true"
            data-ghost
            className="pointer-events-none absolute top-6 left-6 h-10 w-28 rounded border-2 border-dashed border-[#6b7280]"
          />
        )}
        <button
          ref={save}
          type="button"
          className={`${button} w-28`}
          style={STYLES[id]}
          hidden={id === "hidden"}
        >
          <span aria-hidden={id === "aria" || undefined}>★</span> Uložiť
        </button>
        <button ref={cancel} type="button" className={button}>
          Zrušiť
        </button>
      </div>
      <Button variant="outline" size="sm" className="w-fit" onClick={tab}>
        Skús Tab
      </Button>
      <LiveNotes clicked={clicked} focused={focused} reader={hideReader(id)} />
    </div>
  )
}

/** Karta: päť spôsobov, ako skryť prvok, vyskúšaných na skutočnom tlačidle. */
export function HideCard() {
  const [id, setId] = useState<HideId>("none")
  const way = HIDE_WAYS.find((one) => one.id === id)!
  return (
    <DemoCard
      wide
      title="Skry tlačidlo"
      gist="Každý zápis skryje niečo iné: obraz, miesto, ovládanie alebo text pre čítačku."
      explain={way.explain}
      css={hideCss(id)}
      html={hideHtml(id)}
      tailwind={hideTailwind(id)}
      mark={way.mark}
    >
      <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[2fr_3fr]">
        <LiveButtons key={id} id={id} facts={way.facts} />
        <HideTable value={id} onChange={setId} />
      </div>
    </DemoCard>
  )
}
