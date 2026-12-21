"use client"

import { Keyboard } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useSceneKey } from "./use-scene-key"

const LABEL = "Klávesové skratky"

/** Skratky v poradí zobrazenia: klávesy a účinok. */
function shortcuts(codeToggle: boolean): [string[], string][] {
  return [
    [["→"], "Ďalší krok"],
    [["←"], "Predchádzajúci krok"],
    [["Medzera"], "Prehrať alebo pozastaviť"],
    [["R"], "Od začiatku"],
    ...(codeToggle
      ? ([[["T"], "Prepnúť CSS a Tailwind"]] as [string[], string][])
      : []),
    [["D"], "Prepnúť svetlý a tmavý režim"],
    [["Ctrl K", "⌘ K"], "Vyhľadávanie lekcií"],
    [["?"], "Tento zoznam"],
  ]
}

/**
 * Tlačidlo a dialóg so zoznamom klávesových skratiek; otvorí ho aj klávesa `?`.
 * Musí byť vo vnútri `StepPlayer`.
 */
export function ShortcutsHelp({ codeToggle }: { codeToggle: boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useSceneKey<HTMLButtonElement>("?", () => setOpen(true))
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              ref={ref}
              variant="outline"
              size="icon-sm"
              // Na úzkom displeji bez klávesnice by tlačidlo iba skrátilo popis kroku.
              className="max-md:hidden"
              aria-label={LABEL}
              onClick={() => setOpen(true)}
            />
          }
        >
          <Keyboard aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>{LABEL} (?)</TooltipContent>
      </Tooltip>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{LABEL}</DialogTitle>
            <DialogDescription>
              Platia, keď je fokus v scéne alebo na stránke mimo textových polí.
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2">
            {shortcuts(codeToggle).map(([keys, effect]) => (
              <div key={effect} className="contents">
                <dt className="flex gap-1">
                  {keys.map((key) => (
                    <kbd
                      key={key}
                      className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
                    >
                      {key}
                    </kbd>
                  ))}
                </dt>
                <dd>{effect}</dd>
              </div>
            ))}
          </dl>
          <DialogClose
            render={<Button variant="outline" className="justify-self-end" />}
          >
            Zavrieť
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  )
}
