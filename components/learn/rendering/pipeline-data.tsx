import type { RenderingInspection } from "@/lib/rendering/inspection"
import { rounded, size } from "@/lib/rendering/results"
import type { PipelineStage } from "@/lib/scenario/rendering"

function Nodes({ snapshot, boxes = false }: { snapshot: RenderingInspection; boxes?: boolean }) {
  const nodes = snapshot.nodes.filter((node) => !boxes || node.box)
  return (
    <ul className="font-mono text-xs leading-4">
      {nodes.map(({ depth, label }, i) => (
        <li key={i} style={{ marginInlineStart: depth * 12 }} className="flex items-start gap-1 wrap-anywhere">
          {depth > 0 && <span aria-hidden="true" className="mt-1 h-1.5 w-2 shrink-0 border-b border-l border-input" />}
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}

function LayoutBox({ snapshot }: { snapshot: RenderingInspection }) {
  const { rect, padding, content } = snapshot
  const inset = [
    padding.top / rect.h, padding.right / rect.w, padding.bottom / rect.h, padding.left / rect.w,
  ].map((fraction) => `${fraction * 100}%`).join(" ")
  const width = `${rounded(padding.left)} + ${rounded(content.w)} + ${rounded(padding.right)} px`
  return (
    <div className="space-y-1">
      <div aria-hidden="true" data-layout-box
        className="relative max-w-full rounded-[2px] bg-(--box-padding)"
        style={{ width: rect.w, aspectRatio: `${rect.w} / ${rect.h}` }}>
        <div className="absolute rounded-[1px] bg-(--box-content)" style={{ inset }} />
      </div>
      <p className="font-mono">{width}</p>
      <p><span>{size(rect)}</span> <span className="text-muted-foreground">· x {rounded(rect.x)}, y {rounded(rect.y)} px</span></p>
      <div className="flex flex-wrap gap-x-2 gap-y-0.5">
        <span className="inline-flex items-center gap-1"><i aria-hidden className="size-2 rounded-[1px] bg-(--box-content)" />obsah</span>
        <span className="inline-flex items-center gap-1"><i aria-hidden className="size-2 rounded-[1px] bg-(--box-padding)" />padding</span>
      </div>
    </div>
  )
}

/** Údaje z iframe a názorné výstupy jednotlivých staníc. */
export function PipelineData({ stage, snapshot }: { stage: PipelineStage; snapshot: RenderingInspection }) {
  switch (stage) {
    case "dom":
      return <Nodes snapshot={snapshot} />
    case "cssom":
      return (
        <ul className="space-y-1 font-mono wrap-anywhere">
          {snapshot.rules.map((rule) => <li key={rule}>{rule}</li>)}
        </ul>
      )
    case "render":
      return (
        <div className="space-y-1">
          <Nodes snapshot={snapshot} boxes />
          <p className="rounded border border-dashed border-input px-1.5 py-0.5 text-muted-foreground">Bez boxu · <code>span</code></p>
        </div>
      )
    case "layout":
      return <LayoutBox snapshot={snapshot} />
    case "paint":
      return (
        <div className="space-y-1">
          <div className="flex max-w-full items-center px-2 font-sans text-sm font-medium"
            style={{ width: snapshot.rect.w, minHeight: snapshot.rect.h, backgroundColor: snapshot.background, color: snapshot.color }}>
            {snapshot.text}
          </div>
          <p className="text-muted-foreground">Výplň pozadia a text</p>
        </div>
      )
  }
}
