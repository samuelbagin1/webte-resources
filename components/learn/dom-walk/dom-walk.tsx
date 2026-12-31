"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  ELEMENT_MOVES,
  NODE_MOVES,
  pathTo,
  walkCode,
  walkExplain,
  walkStep,
  walkTo,
  walkTree,
  type WalkMove,
  type WalkNode,
} from "@/lib/dom/walk"

import { CellCode } from "../cell-code"
import { Choice } from "../demo-controls"
import { InlineText } from "../inline-text"
import { SceneFrame } from "../scene-frame"
import { WalkCompare } from "./walk-compare"
import { WalkGraph } from "./walk-graph"
import { WalkSource } from "./walk-source"

const SOURCES = {
  odsadené: `<body>
  <p>Prvý <b>odsek</b></p>
  <p>Druhý</p>
</body>`,
  "v jednom riadku": "<body><p>Prvý <b>odsek</b></p><p>Druhý</p></body>",
} as const
type Format = keyof typeof SOURCES
const FORMATS = Object.keys(SOURCES) as Format[]
const TREES = {
  odsadené: walkTree(SOURCES.odsadené),
  "v jednom riadku": walkTree(SOURCES["v jednom riadku"]),
}

const MOVES = { "všetky uzly": NODE_MOVES, "iba prvky": ELEMENT_MOVES } as const
type Mode = keyof typeof MOVES
const MODES = Object.keys(MOVES) as Mode[]

/** Vlastnosti vybraného uzla, ktoré ho odlišujú od iných. */
function Facts({ node, failed }: { node?: WalkNode; failed: boolean }) {
  const facts = node
    ? [
        ["nodeName", node.name],
        ["nodeType", node.kind === "element" ? "1 · prvok" : "3 · text"],
        ["nodeValue", JSON.stringify(node.value)],
      ]
    : [["výsledok", failed ? "TypeError" : "null"]]
  return (
    <dl
      data-walk-facts
      className="grid min-h-18 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-4 gap-y-1 font-mono text-sm wrap-anywhere"
    >
      {facts.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-muted-foreground">{name}</dt>
          <dd className="whitespace-pre-wrap">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

type OutcomeProps = {
  nodes: readonly WalkNode[]
  path: readonly WalkMove[]
}

/** Výraz, uzol, ktorý vrátil, a vysvetlenie. */
function Outcome({ nodes, path }: OutcomeProps) {
  const { id, failed } = walkTo(nodes, path)
  return (
    <>
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2 @3xl:gap-6">
        <div className="min-h-14 [&_pre]:text-sm">
          <CellCode label="JavaScript" lang="javascript">
            {`const uzol = ${walkCode(path)};`}
          </CellCode>
        </div>
        <Facts node={nodes.find((one) => one.id === id)} failed={!!failed} />
      </div>
      <p
        aria-live="polite"
        data-walk-explain
        className="min-h-12 text-sm leading-6"
      >
        <InlineText text={walkExplain(nodes, path)} />
      </p>
    </>
  )
}

type MovesProps = {
  nodes: readonly WalkNode[]
  node?: WalkNode
  moves: readonly WalkMove[]
  onMove: (move: WalkMove) => void
  onReset: () => void
}

/** Tlačidlá s navigačnými vlastnosťami; čo nikam nevedie, je neaktívne. */
function Moves({ nodes, node, moves, onMove, onReset }: MovesProps) {
  return (
    <div
      role="group"
      aria-label="Pohyb po strome"
      className="flex flex-wrap gap-2"
    >
      {moves.map((move) => (
        <Button
          key={move}
          size="sm"
          variant="outline"
          className="font-mono text-xs"
          disabled={!node || walkStep(nodes, node.id, move) === null}
          onClick={() => onMove(move)}
        >
          {move}
        </Button>
      ))}
      <Button size="sm" variant="ghost" onClick={onReset}>
        Začni od body
      </Button>
    </div>
  )
}

/**
 * Prechádzka po strome: klik na vlastnosť posunie výber v grafe aj v HTML a
 * predĺži výraz. Pri zmene zápisu HTML sa ten istý výraz vyhodnotí znova.
 */
export function DomWalk() {
  const [format, setFormat] = useState<Format>("odsadené")
  const [mode, setMode] = useState<Mode>("všetky uzly")
  const [path, setPath] = useState<readonly WalkMove[]>([])
  const nodes = TREES[format]
  const result = walkTo(nodes, path)
  const node = nodes.find(({ id }) => id === result.id)
  return (
    <section
      aria-label="Prechádzka po strome"
      className="@container my-6 min-w-0"
    >
      <SceneFrame>
        <div className="flex flex-wrap gap-x-8 gap-y-3 border-b p-4">
          <Choice
            label="Zápis HTML"
            options={FORMATS}
            value={format}
            onChange={setFormat}
          />
          <Choice
            label="Vlastnosti"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 p-4 @3xl:grid-cols-[17rem_minmax(0,1fr)] @3xl:gap-6">
          <div className="min-h-28">
            <WalkSource source={SOURCES[format]} node={node} />
          </div>
          <WalkGraph
            nodes={nodes}
            current={result.id}
            elementsOnly={mode === "iba prvky"}
            onSelect={(id) => setPath(pathTo(nodes, id, MOVES[mode]) ?? [])}
          />
        </div>
        <div className="flex flex-col gap-4 border-t p-4">
          <Moves
            nodes={nodes}
            node={node}
            moves={MOVES[mode]}
            onMove={(move) => setPath([...path, move])}
            onReset={() => setPath([])}
          />
          <Outcome nodes={nodes} path={path} />
          <WalkCompare nodes={nodes} />
        </div>
      </SceneFrame>
    </section>
  )
}
