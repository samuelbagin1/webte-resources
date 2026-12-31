import { Button } from "@/components/ui/button"

import { Sandbox } from "../sandbox/sandbox"
import type { useDomStep } from "./use-dom-step"

type Props = {
  title: string
  preview: ReturnType<typeof useDomStep>
  /** Prehrá krok znova v novom iframe. */
  onRetry: () => void
}

/** Náhľad DOM scény. Vypĺňa celú časť výsledku, na mobile má výšku obsahu. */
export function DomStage({ title, preview, onRetry }: Props) {
  const { shown, failed, iframeRef, srcdoc } = preview
  const minHeight = Math.min(240, Math.max(64, shown?.height ?? 64))
  return (
    <div className="flex min-h-full min-w-0 flex-col gap-2">
      <div data-sandbox-ready={!!shown} style={{ minHeight }}
        className="relative flex-1 overflow-hidden rounded-xl border bg-card">
        <Sandbox iframeRef={iframeRef} srcdoc={srcdoc} title={`Náhľad: ${title}`}
          className="absolute inset-0 block h-full w-full bg-white" />
      </div>
      {failed && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p role="status">Náhľad zatiaľ neodpovedá.</p>
          <Button size="sm" variant="outline" onClick={onRetry}>Skúsiť znova</Button>
        </div>
      )}
    </div>
  )
}
