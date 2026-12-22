import { createElement } from "react"

import { chapterIcon } from "../icon-map"
import { DRAWINGS } from "./drawings"

/**
 * Kresba lekcie na karte. Vykresľuje ju server a karta ju dostane ako hotový
 * prvok, takže cesty SVG nejdú do JavaScriptu prehliadača.
 */
export function LessonDrawing({ lesson, icon }: { lesson: string; icon?: string }) {
  const d = DRAWINGS[lesson]
  if (!d) {
    // `createElement`: ikona sa vyberá zo zoznamu, nevzniká tu nový komponent.
    return createElement(chapterIcon(icon), { className: "size-12", strokeWidth: 1 })
  }
  return (
    <svg viewBox="0 0 96 56" className="h-14 w-24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}
