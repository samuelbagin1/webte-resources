"use client"

import { Switch } from "@ui-sdk/react/switch"
import { ListChecks, ListX } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { testingStore } from "@/lib/testing"

import { useTesting } from "./use-testing"

/**
 * Prepínač testovania v hornej lište lekcie. Od 640 px má popis a dráhu, pod tým
 * iba ikonu (`ListChecks` zapnuté, `ListX` vypnuté). Vzhľad stavu riadi atribút
 * na `<html>`, preto je správny už pri prvom vykreslení.
 */
export function TestingSwitch() {
  const on = useTesting()
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Switch
            aria-label="Testovanie"
            checked={on}
            onCheckedChange={(checked) => testingStore.set(checked)}
            className="flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border bg-raised text-sm text-muted-foreground shadow-raised outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3"
          />
        }
      >
        <ListChecks aria-hidden="true" className="size-4 sm:hidden testing-off:hidden" />
        <ListX aria-hidden="true" className="hidden size-4 testing-off:max-sm:block" />
        <span className="max-sm:hidden">Testovanie</span>
        <span
          aria-hidden="true"
          className="relative h-4 w-7 rounded-full border border-primary bg-primary max-sm:hidden testing-off:border-input testing-off:bg-muted"
        >
          <span className="absolute top-0.5 left-0.5 size-2.5 translate-x-3 rounded-full bg-primary-foreground testing-off:translate-x-0 testing-off:bg-muted-foreground motion-safe:transition-transform forced-colors:bg-[CanvasText]" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{on ? "Kvízy „Over sa“ sa ukazujú" : "Kvízy „Over sa“ sú skryté"}</TooltipContent>
    </Tooltip>
  )
}
