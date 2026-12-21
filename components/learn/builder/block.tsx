"use client"

import {
  ArrowDownIcon,
  ArrowUpIcon,
  GripVerticalIcon,
  TriangleAlertIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { TransferLists } from "@ui-sdk/core"

import { findBlock, paletteTag, isPaletteKey } from "@/lib/html/builder"
import type { Issue } from "@/lib/html/rules"
import { cn } from "@/lib/utils"

import { InlineText } from "../inline-text"
import { Canvas } from "./parts"
import type { BuilderApi } from "./use-builder"

type Shared = { builder: BuilderApi; lists: TransferLists }

/** Presun bloku do iného kontajnera bez ťahania. */
function MoveMenu({ id, builder }: { id: string; builder: BuilderApi }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" variant="outline" size="xs">
            Presuň do…
            <span className="sr-only"> ({builder.nameOf(id)})</span>
          </Button>
        }
      />
      <DropdownMenuContent>
        {builder.targetsFor(id).map((list) => (
          <DropdownMenuItem
            key={list}
            onClick={() => {
              builder.moveInto(id, list)
              builder.focus(id)
            }}
          >
            {builder.nameOf(list)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Tlačidlá bloku: presun bez ťahania (dotyk, klávesnica, čítač). */
function Actions({ id, builder }: { id: string; builder: BuilderApi }) {
  const name = builder.nameOf(id)
  const at = builder.place(id)
  const icon = (label: string, delta: number, off: boolean) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={`${label}: ${name}`}
      // Zablokované tlačidlo by stratilo fokus klávesnice.
      aria-disabled={off}
      className="aria-disabled:opacity-40"
      onClick={() => {
        if (off) return
        builder.shift(id, delta)
        builder.focus(id)
      }}
    >
      {delta < 0 ? <ArrowUpIcon /> : <ArrowDownIcon />}
    </Button>
  )
  return (
    <span className="ml-auto flex items-center gap-1">
      {icon("Posunúť vyššie", -1, !at || at.index === 0)}
      {icon("Posunúť nižšie", 1, !at || at.index >= at.size - 1)}
      <MoveMenu id={id} builder={builder} />
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Odstrániť: ${name}`}
        onClick={() => {
          builder.remove(id)
          builder.focus(null)
        }}
      >
        <Trash2Icon />
      </Button>
    </span>
  )
}

function Problems({ issues }: { issues: Issue[] }) {
  return issues.map((issue) => (
    <p key={issue.message} className="flex items-start gap-1.5 text-xs">
      <TriangleAlertIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      <span>
        <strong>{issue.level === "chyba" ? "Chyba" : "Odporúčanie"}: </strong>
        <InlineText text={issue.message} />
      </span>
    </p>
  ))
}

/** Jeden blok plátna aj s deťmi. Počas presunu môže byť v zozname položka palety. */
function Block({ id, builder, lists }: Shared & { id: string }) {
  const tag = isPaletteKey(id)
    ? paletteTag(id)
    : findBlock(builder.blocks, id)?.tag
  const issues = builder.issues.filter((i) => i.id === id)
  if (!tag) return null
  const wrong = issues.some((i) => i.level === "chyba")
  return (
    <li
      data-block={tag}
      data-block-id={id}
      className={cn(
        "flex flex-col gap-1.5 rounded-lg border-2 border-input bg-card p-1.5",
        wrong && "border-destructive"
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Canvas.Handle
          value={id}
          aria-label={`Blok ${builder.nameOf(id)}, ťahať alebo stlačiť medzeru`}
          className="flex cursor-grab items-center gap-1 rounded-md border bg-muted px-2 py-1 font-mono text-xs outline-ring focus-visible:outline-2 data-dragging:opacity-40 data-moving:outline-2"
        >
          <GripVerticalIcon aria-hidden className="size-3.5" />
          &lt;{tag}&gt;
        </Canvas.Handle>
        {!isPaletteKey(id) && <Actions id={id} builder={builder} />}
      </div>
      <Problems issues={issues} />
      {!isPaletteKey(id) && <List id={id} builder={builder} lists={lists} />}
    </li>
  )
}

/** Zoznam detí jedného kontajnera; prázdny ostáva viditeľný ako cieľ pustenia. */
export function List({ id, builder, lists }: Shared & { id: string }) {
  const items = lists[id] ?? []
  return (
    <Canvas.List
      value={id}
      aria-label={`Obsah ${builder.nameOf(id)}`}
      className={cn(
        "flex flex-col gap-1.5 rounded-md border border-dashed border-input p-1.5",
        items.length === 0 && "min-h-6"
      )}
    >
      {items.map((child) => (
        <Block key={child} id={child} builder={builder} lists={lists} />
      ))}
    </Canvas.List>
  )
}
