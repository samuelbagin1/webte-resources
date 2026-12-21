import { networkAt, type NetworkExchange } from "@/lib/network/trace"

const request = {
  method: "GET",
  path: "/api/data.json",
  headers: [
    ["Host", "example.com"],
    ["Accept", "application/json"],
  ],
} as const

export const exchangeFixture: NetworkExchange = {
  id: "data",
  request,
  start: 20,
  wait: 100,
  download: 80,
  response: {
    status: 200,
    reason: "OK",
    headers: [["Content-Type", "application/json"]],
    body: '{"items":[]}',
  },
}

const missing: NetworkExchange = {
  id: "missing",
  request: { ...request, path: "/api/missing.json" },
  start: 75,
  wait: 95,
  download: 10,
  response: {
    status: 404,
    reason: "Not Found",
    headers: [["Content-Type", "application/json"]],
    body: '{"error":"Not found"}',
  },
}

export const networkFixture = [exchangeFixture, missing]
export const waterfallFixture = networkAt(networkFixture, 180)
