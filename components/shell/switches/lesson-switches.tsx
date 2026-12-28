"use client"

import { Switch } from "@ui-sdk/react/switch"
import { BookOpen, BookX, ListChecks, ListX, type LucideIcon } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { explanationsSwitch, testingSwitch, type PageSwitch } from "@/lib/page-switch"
import { cn } from "@/lib/utils"

import { usePageSwitch } from "./use-page-switch"

/** Triedy pre vypnutý stav; varianty číta Tailwind zo zdroja, preto sú vypísané celé. */
interface OffStyles {
  hideIcon: string
  showIcon: string
  track: string
  thumb: string
}

interface HeaderSwitchProps {
  store: PageSwitch
  label: string
  icons: { on: LucideIcon; off: LucideIcon }
  hints: { on: string; off: string }
  off: OffStyles
}

/**
 * Prepínač v hornej lište lekcie. Od 1280 px má popis a dráhu, pod tým iba
 * ikonu. Vzhľad stavu riadi atribút na `<html>`, preto je správny už pri prvom
 * vykreslení.
 */
function HeaderSwitch({ store, label, icons, hints, off }: HeaderSwitchProps) {
  const on = usePageSwitch(store)
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Switch
            aria-label={label}
            checked={on}
            onCheckedChange={(checked) => store.set(checked)}
            className="flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border bg-raised text-sm text-muted-foreground shadow-raised outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 xl:px-3"
          />
        }
      >
        <icons.on aria-hidden="true" className={cn("size-4 xl:hidden", off.hideIcon)} />
        <icons.off aria-hidden="true" className={cn("hidden size-4", off.showIcon)} />
        <span className="max-xl:hidden">{label}</span>
        <span
          aria-hidden="true"
          className={cn("relative h-4 w-7 rounded-full border border-primary bg-primary max-xl:hidden", off.track)}
        >
          <span
            className={cn(
              "absolute top-0.5 left-0.5 size-2.5 translate-x-3 rounded-full bg-primary-foreground motion-safe:transition-transform forced-colors:bg-[CanvasText]",
              off.thumb
            )}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>{on ? hints.on : hints.off}</TooltipContent>
    </Tooltip>
  )
}

/** Prepínače lekcie: vysvetlenia a kvízy „Over sa“. */
export function LessonSwitches() {
  return (
    <>
      <HeaderSwitch
        store={explanationsSwitch}
        label="Vysvetlenie"
        icons={{ on: BookOpen, off: BookX }}
        hints={{ on: "Vysvetlenia sa ukazujú", off: "Ukazuje sa iba popis lekcie a ukážky" }}
        off={{
          hideIcon: "explanations-off:hidden",
          showIcon: "explanations-off:max-xl:block",
          track: "explanations-off:border-input explanations-off:bg-muted",
          thumb: "explanations-off:translate-x-0 explanations-off:bg-muted-foreground",
        }}
      />
      <HeaderSwitch
        store={testingSwitch}
        label="Testovanie"
        icons={{ on: ListChecks, off: ListX }}
        hints={{ on: "Kvízy „Over sa“ sa ukazujú", off: "Kvízy „Over sa“ sú skryté" }}
        off={{
          hideIcon: "testing-off:hidden",
          showIcon: "testing-off:max-xl:block",
          track: "testing-off:border-input testing-off:bg-muted",
          thumb: "testing-off:translate-x-0 testing-off:bg-muted-foreground",
        }}
      />
    </>
  )
}
