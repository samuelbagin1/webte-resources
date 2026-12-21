import { parseInline } from "@/lib/text/inline-md"

/**
 * Text s inline `**tučným**` a `` `kódom` ``. Iné značky sa nevyhodnocujú a
 * text sa vkladá ako text (žiadne HTML).
 */
export function InlineText({ text }: { text: string }) {
  return parseInline(text).map((token, i) => {
    if (token.kind === "bold")
      return (
        <strong key={i} className="font-semibold">
          {token.text}
        </strong>
      )
    if (token.kind === "code")
      return (
        <code
          key={i}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]"
        >
          {token.text}
        </code>
      )
    return token.text
  })
}
