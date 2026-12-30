"use client"

import type { MouseEvent, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { CellCode } from "./cell-code"
import { DemoTable } from "./demo-table"
import styles from "./link-states-table.module.css"

type Row = {
  id: string
  css: string
  tailwind: string
  /** Text odkazu je zároveň pokyn, čo s ním urobiť. */
  label: string
  className: string
  explain: ReactNode
}

const ROWS: readonly Row[] = [
  {
    id: "visited",
    css: "a:visited { color: #7a00ff; }",
    tailwind: '<a class="visited:text-[#7a00ff]">',
    label: "Klikni na mňa",
    className: styles.visited,
    explain:
      "Odkaz, na ktorom čitateľ už bol. Po kliknutí ostane fialový. Z dôvodu súkromia sa dajú meniť iba farby.",
  },
  {
    id: "hover",
    css: "a:hover { color: #0055ff; }",
    tailwind: '<a class="hover:text-[#0055ff]">',
    label: "Prejdi po mne myšou",
    className: styles.hover,
    explain:
      "Odkaz pod myšou. Na dotykovej obrazovke myš nie je, preto naň nedávaj nič dôležité.",
  },
  {
    id: "active",
    css: "a:active { color: #008000; }",
    tailwind: '<a class="active:text-[#008000]">',
    label: "Podrž na mne tlačidlo",
    className: styles.active,
    explain:
      "Odkaz počas stlačenia. Vtedy platí aj :hover, preto musí byť :active v kóde až za ním.",
  },
  {
    id: "poradie",
    css: "a:link { color: #d6006c; }\na:hover { color: #0055ff; }",
    tailwind: '<a class="\n  text-[#d6006c]\n  hover:text-[#0055ff]\n">',
    label: "Z ružovej na modrú",
    className: styles.hover,
    explain:
      "Poradie musí byť zachované: najprv a:link, až potom a:hover. Obe pravidlá majú rovnakú špecificitu (0,1,1), preto vyhrá neskoršie. Pri opačnom poradí by odkaz ostal ružový aj pod myšou. Tailwind poradie dodrží sám.",
  },
]

/** Odkazy v ukážke nikam nevedú; iba `:visited` potrebuje skutočné kliknutie. */
const stay = (event: MouseEvent) => event.preventDefault()

function StateRow({ row }: { row: Row }) {
  const visited = row.id === "visited"
  return (
    <tr data-state-row={row.id}>
      <td>
        <div className="flex flex-col gap-2">
          <CellCode label="CSS" lang="css">
            {row.css}
          </CellCode>
          <CellCode label="HTML s Tailwindom" lang="html">
            {row.tailwind}
          </CellCode>
        </div>
      </td>
      <td>
        <div className="rounded-lg border bg-white p-3">
          {/* Cieľ kliknutia je pripnutý k oknu, aby sa stránka neposunula. */}
          {visited && (
            <span
              id="navstiveny"
              aria-hidden
              className="pointer-events-none fixed top-0 left-0 size-px"
            />
          )}
          <a
            id={visited ? undefined : `odkaz-${row.id}`}
            href={visited ? "#navstiveny" : `#odkaz-${row.id}`}
            onClick={visited ? undefined : stay}
            className={cn(
              "text-base font-semibold underline decoration-2 underline-offset-4",
              styles.link,
              row.className
            )}
          >
            {row.label}
          </a>
        </div>
      </td>
      <td className="min-w-56">{row.explain}</td>
    </tr>
  )
}

/** Stavy odkazu v jednej tabuľke: kód, živý odkaz a vysvetlenie. */
export function LinkStatesTable() {
  return (
    <DemoTable
      label="Stavy odkazu"
      caption="Stavy odkazu: kód, živá ukážka a vysvetlenie"
      columns={["Kód", "Ukážka", "Vysvetlenie"]}
      slot="link-states-table"
    >
      {ROWS.map((row) => (
        <StateRow key={row.id} row={row} />
      ))}
    </DemoTable>
  )
}
