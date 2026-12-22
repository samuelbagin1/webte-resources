import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Spoločný rám scény: vonkajší zaoblený obrys, malá medzera a vnútorný rám,
 * v ktorom je obsah scény a pod ním (`footer`) ovládanie krokov. Na úzkom
 * displeji (do 639 px) vonkajší obrys odpadá, aby ostala šírka pre kód.
 */
export function SceneFrame({
  children,
  className,
}: {
  children: ReactNode
  /** Triedy vnútorného rámu. */
  className?: string
}) {
  return (
    <div
      data-slot="scene-frame"
      className="sm:rounded-[1.125rem] sm:border sm:bg-raised sm:p-1.5 sm:shadow-raised"
    >
      <div className={cn("flex min-w-0 flex-col rounded-xl border bg-raised", className)}>
        {children}
      </div>
    </div>
  )
}
