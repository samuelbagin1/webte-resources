"use client"

import { Predict } from "@/components/learn/predict"
import type { Predict as PredictData } from "@/lib/scenario/types"

/**
 * Klientsky obal pre `Predict`: server nemôže poslať funkciu `onResolve`,
 * preto ju katalóg dodá až tu (nerobí nič).
 */
export function PredictDemo({
  predict,
  resolved,
}: {
  predict: PredictData
  resolved: boolean
}) {
  return (
    <Predict predict={predict} resolved={resolved} onResolve={() => {}} />
  )
}
