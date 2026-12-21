import { parseInline } from "@/lib/text/inline-md"

/**
 * Vysvetlenie kroku: 1–2 vety s inline `**tučným**` a `` `kódom` ``.
 * Iné značky sa nevyhodnocujú a text sa vkladá ako text (žiadne HTML).
 */
export function Explain({ text }: { text: string }) {
  return (
    <p className="text-sm leading-6 text-foreground">
      {parseInline(text).map((token, i) => {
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
      })}
    </p>
  )
}
