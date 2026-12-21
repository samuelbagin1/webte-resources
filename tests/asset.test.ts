import { afterEach, describe, expect, it, vi } from "vitest"

import { asset } from "@/lib/asset"

describe("asset", () => {
  afterEach(() => vi.unstubAllEnvs())
  it("bez basePath vráti cestu", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "")
    expect(asset("/vendor/a.js")).toBe("/vendor/a.js")
  })
  it("s basePath pridá prefix", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/webte-resources")
    expect(asset("/vendor/a.js")).toBe("/webte-resources/vendor/a.js")
    expect(asset("vendor/a.js")).toBe("/webte-resources/vendor/a.js")
  })
})
