import { Badge } from "@/components/ui/badge"
import type { EchoState } from "@/lib/scenario/model-states"
import type { NetworkExchange } from "@/lib/network/trace"
import { cn } from "@/lib/utils"

import { NetworkWire } from "../network/network-wire"

/** Props simulácie servera. */
export type ServerEchoProps = { state: EchoState }

function Stored({ stored }: { stored: boolean }) {
  const rows = [
    ["cookie", "webte-demo:id=7", "Path=/javascript/"],
    ["localStorage", "webte-demo:kosik = 3", "iba v prehliadači"],
  ]
  return (
    <section aria-label="Uložené v prehliadači" className="rounded-lg border bg-card p-2">
      <h4 className="font-semibold">Uložené v prehliadači</h4>
      {stored ? (
        <ul>
          {rows.map(([area, value, note]) => (
            <li key={area} className="flex flex-wrap gap-x-2 leading-5">
              <span className="font-medium">{area}</span>
              <span className="font-mono wrap-anywhere">{value}</span>
              <span className="text-muted-foreground">{note}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">Zatiaľ nič.</p>
      )}
    </section>
  )
}

function Received({ request }: { request: NonNullable<EchoState["request"]> }) {
  return (
    <dl className="font-mono leading-5">
      <dt className="sr-only">Cesta</dt>
      <dd className="wrap-anywhere">
        {request.body ? "POST" : "GET"} {request.url}
      </dd>
      <dt className="sr-only">Hlavička Cookie</dt>
      <dd data-cookie className={cn("rounded-sm px-1 wrap-anywhere", request.cookie ? "bg-diff-added" : "border border-dashed")}>
        {request.cookie ? `✓ Cookie: ${request.cookie}` : "✗ bez hlavičky Cookie"}
      </dd>
      {request.body && (
        <>
          <dt className="sr-only">Telo</dt>
          <dd className="rounded-sm bg-diff-changed px-1 wrap-anywhere">telo: {request.body}</dd>
        </>
      )}
    </dl>
  )
}

function exchangeOf(request: NonNullable<EchoState["request"]>): NetworkExchange {
  return {
    id: "echo",
    start: 0,
    wait: 0,
    failure: "",
    request: { method: request.body ? "POST" : "GET", path: request.url, headers: [] },
  }
}

/** Čo z uloženého odíde s požiadavkou; server je simulovaný, web je statický. */
export function ServerEcho({ state }: ServerEchoProps) {
  const { stored, request } = state
  return (
    <section aria-label="Model servera" className="flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2 text-xs">
      <p className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">simulácia</Badge>
        <span className="text-muted-foreground">Web je statický, server iba vypíše, čo by dostal.</span>
      </p>
      <Stored stored={stored} />
      <NetworkWire
        key={request?.url ?? "none"}
        exchanges={request ? [exchangeOf(request)] : []}
        packets={request ? [{ exchange: "echo", part: "request" }] : []}
      />
      <section aria-label="Server dostal" className="rounded-lg border bg-card p-2">
        <h4 className="font-semibold">Server dostal</h4>
        {request ? <Received request={request} /> : <p className="text-muted-foreground">Zatiaľ žiadnu požiadavku.</p>}
      </section>
    </section>
  )
}
