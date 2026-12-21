"use client"

import type { TransferLists } from "@ui-sdk/core"
import {
  BoxIcon,
  HeadingIcon,
  LayoutPanelTopIcon,
  TextIcon,
} from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  BUILDER_TAGS,
  PALETTE,
  paletteTag,
  ROOT,
  TAG_PURPOSE,
  allBlocks,
  type BuilderTag,
} from "@/lib/html/builder"

import { Canvas } from "./parts"
import type { BuilderApi } from "./use-builder"

function TagIcon({ tag }: { tag: BuilderTag }) {
  const Icon = /^h\d$/.test(tag)
    ? HeadingIcon
    : ["p", "span", "address"].includes(tag)
      ? TextIcon
      : ["div", "figure"].includes(tag)
        ? BoxIcon
        : LayoutPanelTopIcon
  return <Icon aria-hidden className="size-4 shrink-0" />
}

/** Kam sa vloží blok pridaný kliknutím. */
function IntoSelect({ builder }: { builder: BuilderApi }) {
  const containers = [ROOT, ...allBlocks(builder.blocks).map((b) => b.id)]
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span id="builder-into">Nové bloky pridať do</span>
      <Select
        value={builder.target}
        onValueChange={(v) => builder.setInto(String(v))}
        items={containers.map((c) => ({ value: c, label: builder.nameOf(c) }))}
      >
        <SelectTrigger
          size="sm"
          aria-labelledby="builder-into"
          data-builder-into
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {containers.map((c) => (
            <SelectItem key={c} value={c}>
              {builder.nameOf(c)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

/** Karty tagov: klik alebo Enter blok pridá, ťahaním sa vloží na zvolené miesto. */
export function Palette({
  builder,
  lists,
}: {
  builder: BuilderApi
  lists: TransferLists
}) {
  return (
    <section aria-label="Paleta tagov" className="flex flex-col gap-2">
      <IntoSelect builder={builder} />
      <Canvas.List
        value={PALETTE}
        aria-label="Tagy"
        className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5"
      >
        {(lists[PALETTE] ?? BUILDER_TAGS).map((key) => {
          const tag = paletteTag(key)
          return (
            <li key={key} className="flex">
              <Canvas.Source
                value={key}
                onClick={() => builder.add(tag)}
                className="flex w-full cursor-grab flex-col gap-1 rounded-lg border border-input bg-card p-2 text-left outline-ring hover:bg-muted focus-visible:outline-2"
              >
                <span className="flex items-center gap-1.5 font-mono text-sm">
                  <TagIcon tag={tag} />
                  &lt;{tag}&gt;
                </span>
                <span className="text-xs text-muted-foreground">
                  {TAG_PURPOSE[tag]}
                </span>
              </Canvas.Source>
            </li>
          )
        })}
      </Canvas.List>
    </section>
  )
}
