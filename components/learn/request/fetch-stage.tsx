import { CheckIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { FetchState } from "@/lib/scenario/model-states"
import type { NetworkPacket } from "@/lib/network/http"
import type { NetworkExchange } from "@/lib/network/trace"
import { cn } from "@/lib/utils"

import { NetworkWire } from "../network/network-wire"
import { JsonViewer } from "./json-viewer"

/** Props vizuálu cesty požiadavky. */
export type FetchStageProps = { state: FetchState }

const PACKETS: Record<FetchState["wire"], NetworkPacket[]> = {
  none: [],
  request: [{ exchange: "data", part: "request" }],
  headers: [{ exchange: "data", part: "response", detail: "iba hlavičky" }],
  body: [{ exchange: "data", part: "body", detail: "časti 1–4 zo 4" }],
}

function exchangeOf({ url, status = 200, statusText = "OK" }: FetchState): NetworkExchange {
  return {
    id: "data",
    start: 0,
    wait: 0,
    download: 0,
    request: { method: "GET", path: url, headers: [] },
    response: { status, reason: statusText, headers: [], body: "" },
  }
}

function Ok({ status }: { status: number }) {
  const ok = status >= 200 && status < 300
  const Icon = ok ? CheckIcon : XIcon
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm px-1", ok ? "bg-diff-added" : "bg-diff-removed")}>
      <Icon aria-hidden className="size-3" />
      {String(ok)}
    </span>
  )
}

const BODY = { none: "–", unread: "neprečítané", reading: "číta sa", read: "prečítané" }

function ResponseCard({ state }: FetchStageProps) {
  const { promise, status, statusText, body, error } = state
  return (
    <section aria-label="Odpoveď fetch" className="flex min-w-0 flex-col gap-1 rounded-lg border bg-card p-2 text-xs">
      <p className="flex flex-wrap items-center gap-1">
        <span className="font-mono font-semibold">fetch(url)</span>
        <Badge variant="outline">{promise === "none" ? "nezavolaný" : promise}</Badge>
      </p>
      {status ? (
        <dl data-response className="grid grid-cols-[auto_1fr] gap-x-2 font-mono leading-5">
          <dt>status</dt>
          <dd className="font-semibold">
            {status} {statusText}
          </dd>
          <dt>ok</dt>
          <dd>
            <Ok status={status} />
          </dd>
          <dt>body</dt>
          <dd>{BODY[body]}</dd>
        </dl>
      ) : (
        <p className="text-muted-foreground">
          {error && promise === "rejected" ? "Objekt Response nevznikol." : "Response zatiaľ neexistuje."}
        </p>
      )}
    </section>
  )
}

function Chunks({ count }: { count: number }) {
  return (
    <div>
      <p className="mb-1">
        Telo odpovede: {count} zo 4 častí
      </p>
      <ol aria-hidden className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((n) => (
          <li key={n} className={cn("rounded-sm border py-1 text-center font-mono", n <= count ? "bg-diff-added" : "border-dashed")}>
            {n <= count ? "✓" : ""}
            {n}
          </li>
        ))}
      </ol>
    </div>
  )
}

function PageContent({ state }: FetchStageProps) {
  const { items, data, body, chunks, error } = state
  if (error) {
    return (
      <p className="rounded-sm border-2 border-destructive bg-diff-removed px-2 py-1 font-mono wrap-anywhere">
        ✗ {error}
      </p>
    )
  }
  if (items) {
    return (
      <ul aria-label="Zoznam v stránke" className="list-disc pl-5 text-sm leading-6">
        {items.map((item) => (
          <li key={item} className="animate-in fade-in motion-reduce:animate-none">
            {item}
          </li>
        ))}
      </ul>
    )
  }
  if (data) return <JsonViewer value={data} label="Sparsované dáta" />
  if (body === "reading") return <Chunks count={chunks} />
  return <p className="text-muted-foreground">Zoznam v stránke je prázdny.</p>
}

/** Správy na sieti, objekt `Response` a dáta, ktoré sa dostanú do stránky. */
export function FetchStage({ state }: FetchStageProps) {
  return (
    <section aria-label="Model požiadavky" className="flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2">
      <p className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">simulácia</Badge>
        <span className="text-xs text-muted-foreground">Kroky neposielajú žiadnu požiadavku.</span>
      </p>
      <NetworkWire key={state.wire} exchanges={[exchangeOf(state)]} packets={PACKETS[state.wire]} />
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        <ResponseCard state={state} />
        <section aria-label="Dáta v stránke" className="min-w-0 rounded-lg border bg-card p-2 text-xs">
          <PageContent state={state} />
        </section>
      </div>
    </section>
  )
}
