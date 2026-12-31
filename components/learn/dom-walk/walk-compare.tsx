import { compareBody, type WalkNode } from "@/lib/dom/walk"

/** Tie isté otázky na `body` vlastnosťami pre všetky uzly a iba pre prvky. */
export function WalkCompare({ nodes }: { nodes: readonly WalkNode[] }) {
  return (
    <div
      className="overflow-x-auto rounded-xl border"
      tabIndex={0}
      role="region"
      aria-label="Všetky uzly a iba prvky"
    >
      <table className="w-full table-fixed border-collapse text-left text-xs wrap-anywhere @lg:text-sm">
        <caption className="sr-only">
          Čo vráti `document.body` v zvolenom HTML
        </caption>
        <thead className="bg-muted">
          <tr>
            {["body", "Všetky uzly", "Iba prvky"].map((name) => (
              <th key={name} scope="col" className="px-2 py-2">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {compareBody(nodes).map(({ name, cells }) => (
            <tr key={name} className="border-t [&_td]:px-2 [&_td]:py-2">
              <th scope="row" className="px-2">
                {name}
              </th>
              {cells.map(({ code, value }) => (
                <td key={code}>
                  <code className="block font-mono text-xs text-muted-foreground">
                    {code}
                  </code>
                  <code className="font-mono font-semibold">{value}</code>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
