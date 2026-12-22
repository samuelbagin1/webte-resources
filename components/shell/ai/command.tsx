import { CopyButton } from "@/components/learn/code-panel/copy-button"

/** Príkaz do terminálu s tlačidlom na kopírovanie; dlhý príkaz sa zalomí. */
export function Command({ text }: { text: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted p-3 text-foreground">
      <code className="min-w-0 flex-1 basis-64 font-mono text-sm wrap-anywhere">{text}</code>
      <CopyButton text={text} />
    </div>
  )
}
