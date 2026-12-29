import { CheckIcon, XIcon } from "lucide-react"
import type { ReactNode } from "react"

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
  body: [{ exchange: "data", part: "body", detail: "ešte nie je celé" }],
  response: [{ exchange: "data", part: "response", detail: "hlavičky aj telo" }],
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
/** Promise z `res.json()` vznikne až volaním a splní sa po prečítaní celého tela. */
const JSON_PROMISE = { none: "none", unread: "none", reading: "pending", read: "fulfilled" } as const

type CardProps = { call: string; label: string; badge: string; children: ReactNode }

const promiseText = (promise: FetchState["promise"]) => (promise === "none" ? "nezavolané" : promise)

/** Jedno volanie, jeho stav (Promise alebo `readyState`) a hodnota, ktorú dá. */
function CallBox({ call, label, badge, children }: CardProps) {
  return (
    <section aria-label={label} className="flex min-w-0 flex-col gap-1 rounded-lg border bg-card p-2 text-xs">
      <p className="flex flex-wrap items-center gap-1">
        <span className="font-mono font-semibold">{call}</span>
        <Badge variant="outline">{badge}</Badge>
      </p>
      {children}
    </section>
  )
}

function Failure({ text }: { text: string }) {
  return (
    <p className="rounded-sm border-2 border-destructive bg-diff-removed px-2 py-1 font-mono wrap-anywhere">
      ✗ {text}
    </p>
  )
}

function Response({ state }: FetchStageProps) {
  const { promise, status, statusText, body, error } = state
  if (promise === "rejected") return <Failure text={error ?? "chyba"} />
  if (!status) return <p className="text-muted-foreground">Premenná res ešte nemá hodnotu.</p>
  return (
    <dl data-response className="grid grid-cols-[auto_1fr] gap-x-2 font-mono leading-5">
      <dt>res.status</dt>
      <dd className="font-semibold">
        {status} {statusText}
      </dd>
      <dt>res.ok</dt>
      <dd>
        <Ok status={status} />
      </dd>
      <dt>telo</dt>
      <dd>{BODY[body]}</dd>
    </dl>
  )
}

/** Začiatok tela ako text. */
function BodyText({ text }: { text?: string }) {
  if (!text) return null
  return <p className="rounded-sm border border-dashed px-2 py-1 font-mono wrap-anywhere">{text}…</p>
}

/** Neúplný text JSON: objekt sa z neho ešte nedá vytvoriť. */
function PartialBody({ text }: { text?: string }) {
  return (
    <>
      <p>Čaká na celé telo odpovede.</p>
      <BodyText text={text} />
    </>
  )
}

function Data({ state }: FetchStageProps) {
  const { data, body, partial, error, promise } = state
  if (error) {
    return promise === "rejected" ? <p className="text-muted-foreground">Preskočené, kód pokračuje v catch.</p> : <Failure text={`throw ${error}`} />
  }
  if (data) return <JsonViewer value={data} label="Hodnota premennej data" />
  if (body === "reading") return <PartialBody text={partial} />
  return <p className="text-muted-foreground">Premenná data ešte nemá hodnotu.</p>
}

/** Okno prehliadača: biela plocha ukazuje iba to, čo je naozaj v stránke. */
function PageWindow({ items }: Pick<FetchState, "items">) {
  return (
    <section aria-label="Stránka" className="flex min-w-0 flex-col overflow-hidden rounded-lg border text-xs">
      <p className="flex items-center gap-1 border-b bg-muted px-2 py-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} aria-hidden className="size-2 rounded-full border border-input" />
        ))}
        <span className="ml-1 font-semibold">Stránka</span>
        <span className="ml-auto text-muted-foreground">{items ? "zoznam pridaný" : "zatiaľ bez zoznamu"}</span>
      </p>
      {/* Miesto pre tri položky, aby sa výška medzi krokmi nemenila. */}
      <div className="min-h-15 flex-1 bg-white px-2 py-1.5 text-black">
        {items && (
          <ul aria-label="Zoznam v stránke" className="list-disc pl-6 font-serif text-sm leading-4">
            {items.map((item) => (
              <li key={item} className="animate-in fade-in motion-reduce:animate-none">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

/** Stav odpovede a hotové dáta pod menami, ktoré používa kód. */
function Loaded({ state, status, data }: FetchStageProps & { status: string; data: string }) {
  return (
    <>
      <p className="font-mono">
        {status}{" "}
        <span className="font-semibold">
          {state.status} {state.statusText}
        </span>
      </p>
      {state.data ? <JsonViewer value={state.data} label={`Hodnota ${data}`} root={data} /> : null}
    </>
  )
}

/** Axios: jeden Promise, ktorý vráti hotové dáta. */
function AxiosBox({ state }: FetchStageProps) {
  return (
    <CallBox call="axios.get(url)" label="Odpoveď Axios" badge={promiseText(state.promise)}>
      {state.promise === "fulfilled" ? (
        <Loaded state={state} status="res.status" data="res.data" />
      ) : (
        <p className="text-muted-foreground">Premenná res ešte nemá hodnotu.</p>
      )}
    </CallBox>
  )
}

const AJAX_STATE = { none: "nezavolané", pending: "čaká", fulfilled: "success", rejected: "error" }

/** jQuery: objekt z JSON dostane `success` ako parameter. */
function AjaxBox({ state }: FetchStageProps) {
  return (
    <CallBox call="$.ajax({ … })" label="Odpoveď jQuery" badge={AJAX_STATE[state.promise]}>
      {state.data ? (
        <Loaded state={state} status="stav" data="data" />
      ) : (
        <p className="text-muted-foreground">Funkcia success ešte nebežala.</p>
      )}
    </CallBox>
  )
}

/** XHR: namiesto Promise má `readyState` a odpoveď ako text, ktorý spracuje kód. */
function XhrBox({ state }: FetchStageProps) {
  const { readyState, status, data, partial } = state
  return (
    <CallBox call="xhr" label="Odpoveď XHR" badge={readyState ? `readyState ${readyState}` : "nevytvorený"}>
      {status ? <Loaded state={state} status="xhr.status" data="data" /> : <p className="text-muted-foreground">Funkcia onload ešte nebežala.</p>}
      {status && !data ? (
        <>
          <p className="font-mono">xhr.responseText</p>
          <BodyText text={partial} />
        </>
      ) : null}
    </CallBox>
  )
}

function FetchBoxes({ state }: FetchStageProps) {
  return (
    <>
      <CallBox call="fetch(url)" label="Odpoveď fetch" badge={promiseText(state.promise)}>
        <Response state={state} />
      </CallBox>
      <CallBox call="res.json()" label="Dáta z res.json()" badge={promiseText(JSON_PROMISE[state.body])}>
        <Data state={state} />
      </CallBox>
    </>
  )
}

const BOXES = { fetch: FetchBoxes, axios: AxiosBox, jquery: AjaxBox, xhr: XhrBox }

/** Správy na sieti, karty volaní (`fetch` a `res.json()`, jQuery, Axios alebo XHR) a obsah stránky. */
export function FetchStage({ state }: FetchStageProps) {
  const Boxes = BOXES[state.client ?? "fetch"]
  return (
    <section aria-label="Model požiadavky" className="flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2">
      <NetworkWire key={state.wire} exchanges={[exchangeOf(state)]} packets={PACKETS[state.wire]} server="Server (simulácia)" />
      <div className={cn("grid min-w-0 gap-2 sm:grid-cols-2", !state.client && "sm:[&>:nth-child(2)]:row-span-2")}>
        <Boxes state={state} />
        <PageWindow items={state.items} />
      </div>
    </section>
  )
}
