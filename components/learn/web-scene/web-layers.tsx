"use client"

import { Switch, SwitchThumb } from "@ui-sdk/react/switch"
import { useState } from "react"

import type { WebLayersDemo } from "@/lib/scenario/web-preview"

import { ChangeLog, rowText } from "../change-log"
import { CodePanel } from "../code-panel/code-panel"
import { SceneFrame } from "../scene-frame"
import { SceneLayout } from "../scene-layout"
import { WebPreview } from "./web-preview"

const LAYERS = [
  {
    id: "html",
    label: "HTML",
    name: "index.html",
    effect: "štruktúra dokumentu",
  },
  { id: "css", label: "CSS", name: "styly.css", effect: "štýly stránky" },
  { id: "js", label: "JS", name: "app.js", effect: "skript v dokumente" },
] as const

type Layer = (typeof LAYERS)[number]["id"]
type Flags = Record<Layer, boolean>

function LayerSwitches({
  flags,
  toggle,
}: {
  flags: Flags
  toggle: (layer: Layer) => void
}) {
  return (
    <div
      role="group"
      aria-label="Vrstvy stránky"
      className="flex flex-wrap gap-2"
    >
      {LAYERS.map(({ id, label }) => (
        <Switch
          key={id}
          aria-label={label}
          checked={flags[id]}
          onCheckedChange={() => toggle(id)}
          className="group flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-2 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span
            aria-hidden
            className="relative flex h-4 w-7 items-center rounded-full border border-input bg-muted group-data-checked:border-primary group-data-checked:bg-primary"
          >
            <SwitchThumb className="absolute left-0.5 size-2.5 rounded-full bg-muted-foreground group-data-checked:translate-x-3 group-data-checked:bg-primary-foreground motion-safe:transition-transform" />
          </span>
          {label}
        </Switch>
      ))}
    </div>
  )
}

function layerRows(flags: Flags, changed?: Layer) {
  return LAYERS.filter(({ id }) => !changed || id === changed).map(
    ({ id, label, effect }) => ({
      selector: label,
      prop: id,
      label: effect,
      before: changed ? (flags[id] ? "vypnuté" : "zapnuté") : "—",
      after: flags[id] ? "zapnuté" : "vypnuté",
      count: 1,
    })
  )
}

type Click = { key: string; before: number; after: number }

/** Zmena vrstvy, alebo po kliknutí v náhľade počet položiek v DOM. */
function LayersNotes({ flags, changed, click }: { flags: Flags; changed?: Layer; click?: Click }) {
  const row = click && {
    selector: "li",
    prop: "click",
    label: "po kliknutí · položky v DOM",
    before: String(click.before),
    after: String(click.after),
    count: 1,
  }
  return (
    <>
      <ChangeLog
        rows={row ? [row] : layerRows(flags, changed)}
        math={
          row && row.before === row.after
            ? "Po kliknutí: žiadna zmena v DOM."
            : undefined
        }
      />
      <p className="sr-only" aria-live="polite">
        {row
          ? rowText(row)
          : LAYERS.map(
              ({ id, label }) => `${label} ${flags[id] ? "zapnuté" : "vypnuté"}`
            ).join(". ")}
      </p>
    </>
  )
}

function LayersResult({
  files,
  flags,
  onClick,
}: {
  files: WebLayersDemo
  flags: Flags
  onClick: (before: number, after: number) => void
}) {
  const enabled = {
    html: flags.html ? files.html : "",
    css: flags.css ? files.css : "",
    js: flags.js ? files.js : "",
  }
  return (
    <>
      {!flags.html && (
        <p className="text-sm text-muted-foreground">
          HTML je vypnuté. Náhľad nemá tlačidlo ani zoznam.
        </p>
      )}
      <WebPreview files={enabled} watch={files.watch} onChange={onClick} />
    </>
  )
}

/** Tri prepínače nad rovnakými súbormi. Zmenu počtu uzlov číta z izolovaného náhľadu. */
export function WebLayers({ files }: { files: WebLayersDemo }) {
  const [flags, setFlags] = useState<Flags>({ html: true, css: true, js: true })
  const [changed, setChanged] = useState<Layer>()
  const [click, setClick] = useState<Click>()
  const tabs = LAYERS.map(({ id, name }) => {
    const lines = (
      id === "html" ? (files.document ?? files.html) : files[id]
    ).split("\n")
    return {
      id,
      label: name,
      code: { lines, introducedAt: lines.map(() => (flags[id] ? -1 : 1)) },
      copy: lines.join("\n"),
    }
  })
  const key = LAYERS.map(({ id }) => (flags[id] ? "1" : "0")).join("")
  return (
    <div className="my-6 flex min-w-0 flex-col gap-3">
      <LayerSwitches
        flags={flags}
        toggle={(id) => {
          setChanged(id)
          setFlags((old) => ({ ...old, [id]: !old[id] }))
        }}
      />
      <SceneFrame>
        <SceneLayout
          code={<CodePanel label="Súbory stránky" tabs={tabs} step={0} />}
          result={
            <div className="grid gap-2">
              <LayersResult
                key={key}
                files={files}
                flags={flags}
                onClick={(before, after) => setClick({ key, before, after })}
              />
            </div>
          }
          aside={
            <LayersNotes
              flags={flags}
              changed={changed}
              click={click?.key === key ? click : undefined}
            />
          }
        />
      </SceneFrame>
    </div>
  )
}
