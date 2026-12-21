"use client"

import type { Predict as PredictData } from "@/lib/scenario/types"

import { Predict } from "./predict"

/** Samostatná predpoveď v texte lekcie, ktorá nepatrí k žiadnemu kroku. */
export function PredictCard({ predict }: { predict: PredictData }) {
  return (
    <div className="my-4">
      <Predict predict={predict} onResolve={() => {}} />
    </div>
  )
}
