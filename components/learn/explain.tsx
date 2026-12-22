import { InlineText } from "./inline-text"

/** Vysvetlenie kroku: 1–2 vety s inline `**tučným**` a `` `kódom` ``. */
export function Explain({ text }: { text: string }) {
  return (
    <p data-step-explain className="text-sm leading-6 text-foreground">
      <InlineText text={text} />
    </p>
  )
}
