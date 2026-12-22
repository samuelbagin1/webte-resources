import { Badge } from "@/components/ui/badge"
import type { RenderingInspection } from "@/lib/rendering/inspection"
import { size, treeMembership, yesNo } from "@/lib/rendering/results"
import { cn } from "@/lib/utils"

const labels = ["DOM", "Render", "Accessibility"] as const

function TreeSlot({ tree, present, snapshot }: {
  tree: (typeof labels)[number]
  present: boolean
  snapshot: RenderingInspection
}) {
  const boxUnpainted = tree === "Render" && (snapshot.visibility !== "visible" || Number(snapshot.opacity) === 0)
  return (
    <div className={cn(
      "grid min-h-9 place-items-center rounded border px-1 text-center",
      present && !boxUnpainted ? "border-border bg-muted" : "border-dashed border-input text-muted-foreground",
    )}>
      {present ? (
        <span className="font-mono">{tree === "Render" ? size(snapshot.rect) : tree === "DOM" ? `<${snapshot.tag}>` : snapshot.text}</span>
      ) : <span aria-hidden="true">—</span>}
    </div>
  )
}

/** Ukáže prítomnosť jedného prvku v DOM a dvoch zjednodušených modeloch. */
export function ThreeTreesView({ snapshot }: { snapshot: RenderingInspection }) {
  const membership = treeMembership(snapshot)
  const painted = snapshot.visibility === "visible" && Number(snapshot.opacity) > 0
  return (
    <section aria-label="Tri stromy" className="min-w-0 space-y-2 rounded-xl border bg-card p-2 text-xs">
      <div className="grid grid-cols-3 gap-1">
        {labels.map((tree) => (
          <div key={tree} className="min-w-0 space-y-1 rounded-md border p-1.5 wrap-anywhere">
            <h3 className="font-semibold">{tree}</h3>
            <TreeSlot tree={tree} present={membership[tree]} snapshot={snapshot} />
            <p>{membership[tree] ? "✓ V strome" : "✕ Mimo stromu"}</p>
            {tree === "Render" && (
              <p>{membership.Render ? (painted ? "Viditeľný box" : "Box bez viditeľnej kresby") : "Bez boxu"}</p>
            )}
            {tree === "Accessibility" && <Badge variant="outline" className="h-auto whitespace-normal wrap-anywhere">zjednodušené</Badge>}
          </div>
        ))}
      </div>
      <p>Render je model podľa <code>display</code>. Accessibility odhaduje prítomnosť podľa CSS a ARIA.</p>
      <p>Fokus cez Tab · {yesNo(snapshot.tabStop)}</p>
    </section>
  )
}
