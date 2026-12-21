import {
  ArrowLeftIcon,
  ArrowRightIcon,
  MonitorIcon,
  ServerIcon,
} from "lucide-react"

import type { NetworkPacket } from "@/lib/network/http"
import type { NetworkExchange } from "@/lib/network/trace"
import { cn } from "@/lib/utils"

import styles from "./network-wire.module.css"

/** Props prenosu správ. Výber je riadený volajúcim. */
export type NetworkWireProps = {
  exchanges: readonly NetworkExchange[]
  packets: readonly NetworkPacket[]
  browser?: string
  server?: string
  selected?: NetworkPacket
  onSelect?: (packet: NetworkPacket) => void
}

const DIRECTIONS = {
  request: "z prehliadača na server",
  response: "zo servera do prehliadača",
  body: "zo servera do prehliadača",
}

function Packet({
  packet,
  exchange,
  active,
  onSelect,
}: {
  packet: NetworkPacket
  exchange: NetworkExchange
  active: boolean
  onSelect?: NetworkWireProps["onSelect"]
}) {
  const request = packet.part === "request"
  const className = cn(
    "flex w-fit max-w-[calc(100%-1.5rem)] min-w-0 items-center gap-2 rounded-md border bg-background p-2 text-left",
    request ? "mr-6" : "ml-6",
    active && "outline-2 outline-ring"
  )
  return (
    <li
      className={cn(
        "flex",
        request ? styles.request : cn(styles.response, "justify-end")
      )}
    >
      {onSelect ? (
        <button
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(packet)}
          className={cn(
            className,
            "cursor-pointer hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <PacketText packet={packet} exchange={exchange} />
        </button>
      ) : (
        <div className={className}>
          <PacketText packet={packet} exchange={exchange} />
        </div>
      )}
    </li>
  )
}

function PacketText({
  packet,
  exchange,
}: {
  packet: NetworkPacket
  exchange: NetworkExchange
}) {
  const request = packet.part === "request"
  const Arrow = request ? ArrowRightIcon : ArrowLeftIcon
  const label = {
    request: "Požiadavka",
    response: "Odpoveď",
    body: "Telo odpovede",
  }[packet.part]
  const direction = DIRECTIONS[packet.part]
  const { method, path } = exchange.request
  const status = !request && exchange.response?.status
  return (
    <>
      <Arrow aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0">
        <span className="block text-xs text-muted-foreground">
          {label} <span className="sr-only">{direction}</span>
        </span>
        <span className="block font-mono text-xs font-medium wrap-anywhere">
          {method} {path}
          {status && ` · ${status}`}
        </span>
        {packet.detail && (
          <span className="block text-xs">{packet.detail}</span>
        )}
      </span>
    </>
  )
}

/** Správy medzi klientom a serverom, so šípkami a textom pre oba smery. */
export function NetworkWire({
  exchanges,
  packets,
  selected,
  onSelect,
  browser = "Prehliadač",
  server = "Server",
}: NetworkWireProps) {
  return (
    <section
      aria-label="Prenos správ HTTP"
      className="flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <div className="flex items-center gap-2 text-xs font-medium">
        <span className="flex items-center gap-1.5">
          <MonitorIcon aria-hidden="true" className="size-4 shrink-0" />
          {browser}
        </span>
        <span
          aria-hidden="true"
          className="min-w-2 flex-1 border-t border-dashed border-input"
        />
        <span className="flex items-center gap-1.5">
          <ServerIcon aria-hidden="true" className="size-4 shrink-0" />
          {server}
        </span>
      </div>
      {packets.length ? (
        <ul className="grid gap-2">
          {packets.map((packet, i) => {
            const exchange = exchanges.find((e) => e.id === packet.exchange)
            if (!exchange) return null
            return (
              <Packet
                key={`${packet.exchange}-${packet.part}-${i}`}
                packet={packet}
                exchange={exchange}
                onSelect={onSelect}
                active={
                  selected?.exchange === packet.exchange &&
                  selected.part === packet.part
                }
              />
            )
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          V tomto kroku sa neposiela žiadna správa.
        </p>
      )}
    </section>
  )
}
