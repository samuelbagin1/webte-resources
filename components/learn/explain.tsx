import { InlineText } from "./inline-text"

/** Vysvetlenie kroku s inline `**tučným**` a `` `kódom` ``; prázdny riadok v texte oddelí odsek. */
export function Explain({ text }: { text: string }) {
  return (
    <p data-step-explain className="text-sm leading-6 whitespace-pre-line text-foreground">
      <InlineText text={text} />
    </p>
  )
}
