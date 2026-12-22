"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { progressStore } from "@/lib/progress"

import { useProgress } from "../progress/use-progress"

/** Vymazanie postupu s potvrdením. Ukáže sa, iba ak je čo vymazať. */
export function ClearProgress() {
  const progress = useProgress()
  const [open, setOpen] = useState(false)
  const [cleared, setCleared] = useState(false)
  const empty = progress.visited.length === 0 && !progress.last
  return (
    <div className="flex flex-col items-start gap-2">
      {!empty && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant="outline" size="sm" />}>Vymazať postup</DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Vymazať postup?</DialogTitle>
              <DialogDescription>
                Zmaže sa zoznam navštívených a dokončených lekcií a miesto, kde si skončil. Nedá sa to vrátiť.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Zrušiť</DialogClose>
              <Button
                variant="destructive"
                onClick={() => {
                  progressStore.clear()
                  setOpen(false)
                  setCleared(true)
                }}
              >
                Vymazať
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      <p role="status" className="text-sm text-muted-foreground">
        {cleared && empty ? "Postup je vymazaný." : ""}
      </p>
    </div>
  )
}
