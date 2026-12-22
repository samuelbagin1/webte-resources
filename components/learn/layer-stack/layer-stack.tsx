import { Card } from "@/components/ui/card"
import type { DomSnapshot } from "@/lib/dom/types"

type Props = NonNullable<DomSnapshot["prototype"]>
const methods = new Set(["addEventListener", "appendChild", "click"])

/** Zobrazí vrstvy v poradí od všeobecného rozhrania k najkonkrétnejšiemu. */
export function LayerStack({ layers, active, revision }: Props) {
  return (
    <section aria-label="Vrstvy rozhraní" className="min-w-0 space-y-1">
      <h3 className="text-sm font-medium">Vrstvy rozhraní</h3>
      <ol key={revision} role="list" className="grid gap-1">
        {layers.map(({ name, members }, index) => (
          <li key={name}>
            <Card className="flex flex-row flex-wrap items-baseline gap-x-2 gap-y-0 rounded-md px-2 py-1 text-xs shadow-none motion-safe:animate-[dom-observed_360ms_ease-out_both]"
              style={{ animationDelay: `${index * 60}ms` }}>
              <code className="font-semibold wrap-anywhere">{name}</code>
              {members.map((member) => (
                <code key={member} className={active.includes(member) ? "rounded bg-diff-added px-1 font-semibold wrap-anywhere" : "text-muted-foreground wrap-anywhere"}>
                  {member}{methods.has(member) ? "()" : ""}
                </code>
              ))}
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}
