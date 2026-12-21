"use client"

import { useState } from "react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { relativePath } from "@/lib/html/paths"
import { cn } from "@/lib/utils"

const PAGES = ["/index.html", "/o-nas.html", "/kurz/uloha.html"]
const TARGETS = ["/index.html", "/img/logo.png", "/kurz/img/graf.png"]
const FILES = [
  "/index.html",
  "/o-nas.html",
  "/img/logo.png",
  "/kurz/uloha.html",
  "/kurz/img/graf.png",
]

function Pick({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <ToggleGroup
        aria-label={label}
        variant="outline"
        size="sm"
        className="flex-wrap"
        value={[value]}
        // Jedna možnosť musí ostať zvolená.
        onValueChange={(v) => v.length > 0 && onChange(String(v.at(-1)))}
      >
        {options.map((o) => (
          <ToggleGroupItem key={o} value={o} className="font-mono">
            {o}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

/** Diagram ciest: zo zvolenej stránky na zvolený súbor. */
export function PathExplorer() {
  const [from, setFrom] = useState("/kurz/uloha.html")
  const [to, setTo] = useState("/img/logo.png")
  return (
    <section
      aria-label="Cesty k súborom"
      className="flex flex-col gap-3 rounded-xl border p-3 text-sm"
    >
      <Pick
        label="Stránka s odkazom"
        options={PAGES}
        value={from}
        onChange={setFrom}
      />
      <Pick label="Cieľ odkazu" options={TARGETS} value={to} onChange={setTo} />
      <ul aria-label="Súbory webu" className="font-mono text-xs">
        {FILES.map((file) => (
          <li
            key={file}
            className={cn(
              "rounded px-1",
              file === from && "bg-diff-changed",
              file === to && "bg-diff-added"
            )}
          >
            {file}
            {file === from && " ← stránka"}
            {file === to && " ← cieľ"}
          </li>
        ))}
      </ul>
      <dl role="status" className="grid gap-1">
        <dt className="text-xs text-muted-foreground">Relatívna cesta</dt>
        <dd className="font-mono break-all">{relativePath(from, to)}</dd>
        <dt className="text-xs text-muted-foreground">Od koreňa webu</dt>
        <dd className="font-mono break-all">{to}</dd>
        <dt className="text-xs text-muted-foreground">Absolútna adresa</dt>
        <dd className="font-mono break-all">https://example.com{to}</dd>
      </dl>
    </section>
  )
}
