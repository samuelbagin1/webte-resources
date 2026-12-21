import type { NetworkExchange } from "./trace"

/** Odkaz na zobrazenú správu jednej výmeny HTTP, prípadne časť tela odpovede. */
export type NetworkPacket = {
  exchange: string
  part: "request" | "response" | "body"
  /** Doplnok smeru prenosu, napríklad „hlavičky“ alebo „časť 2 zo 4“. */
  detail?: string
}

function message(
  start: string,
  headers: NetworkExchange["request"]["headers"],
  body?: string
): string[] {
  return [
    start,
    ...headers.map(([key, value]) => `${key}: ${value}`),
    "",
    ...(body?.split("\n") ?? []),
  ]
}

/** Pôvodný text HTTP/1.1 rozdelený na riadky vrátane prázdneho oddeľovača. */
export function httpLines(
  exchange: NetworkExchange,
  part: "request" | "response"
): string[] {
  const { request, response } = exchange
  if (part === "request") {
    return message(
      `${request.method} ${request.path} HTTP/1.1`,
      request.headers,
      request.body
    )
  }
  return response
    ? message(
        `HTTP/1.1 ${response.status} ${response.reason}`,
        response.headers,
        response.body
      )
    : []
}

/** Veľkosť tela HTTP zapísaného v UTF-8. */
export const bodyBytes = (body: string) => new TextEncoder().encode(body).length
