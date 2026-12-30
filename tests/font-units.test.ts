import { expect, it } from "vitest"

import { fontUnits } from "@/lib/css/font-units"

it("prepočíta px na rem podľa koreňa a em podľa rodiča", () => {
  expect(fontUnits(24, 20)).toMatchObject({ rem: 1.5, em: 1.2, exact: true })
  expect(fontUnits(16, 20)).toMatchObject({ rem: 1, em: 0.8 })
})

it("nájde najbližšiu triedu Tailwindu, pri zhode vzdialeností menšiu", () => {
  const name = (px: number) => fontUnits(px, 20).tailwind.name
  expect([24, 26, 28, 22, 60].map(name)).toEqual(["text-2xl", "text-2xl", "text-3xl", "text-xl", "text-5xl"])
  expect(fontUnits(26, 20).exact).toBe(false)
})
