/** Spojí nástroje z `lib/agent` so stránkou. Načíta sa iba v prehliadači s WebMCP. */

import { selectCodeTab } from "@/components/learn/code-panel/use-code-tab"
import { registerLessonTools, type AgentLesson, type ModelContext } from "@/lib/agent"
import { lessonHref, type NavChapter } from "@/lib/content/nav"

import { readScenes } from "./read-scenes"

/** Čo potrebuje registrácia od aplikácie. */
export interface AgentSession {
  context: ModelContext
  chapters: NavChapter[]
  /** Navigácia routerom (doplní `basePath`). */
  navigate: (href: string) => void
}

const lessonsOf = (chapters: NavChapter[]): AgentLesson[] =>
  chapters.flatMap((c) =>
    c.lessons.map((l) => ({ path: `${c.slug}/${l.slug}`, title: l.title, chapter: c.title }))
  )

const LOAD_TIMEOUT = 5000

/** Počká, kým je v adrese nová lekcia a na stránke jej obsah. */
function rendered(href: string): Promise<void> {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    const check = () => {
      const ready = window.location.pathname.endsWith(href) && document.querySelector("article")
      // Dva snímky navyše: scény sa pripoja až po obsahu.
      if (ready) requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      else if (Date.now() - started > LOAD_TIMEOUT) reject(new Error("Lekcia sa nenačítala."))
      else setTimeout(check, 50)
    }
    check()
  })
}

/** Zaregistruje nástroje a vráti funkciu, ktorá ich odregistruje. */
export function startAgentSession({ context, chapters, navigate }: AgentSession): () => void {
  const lessons = lessonsOf(chapters)
  return registerLessonTools(context, {
    lessons: () => lessons,
    openLesson: async (path) => {
      const [chapter, lesson] = path.split("/")
      const href = lessonHref(chapter, lesson)
      navigate(href)
      await rendered(href)
    },
    currentPath: () => {
      const path = window.location.pathname
      return lessons.find((l) => path.endsWith(`/${l.path}/`))?.path ?? ""
    },
    scenes: () => readScenes(document),
    setLanguage: (language) => {
      // Stĺpec „HTML s Tailwindom“ nie je záložka na prepnutie.
      const tailwind = [...document.querySelectorAll('[aria-label="Jazyk kódu"] [role="tab"]')].some(
        (tab) => tab.textContent?.trim() === "Tailwind"
      )
      if (tailwind) selectCodeTab(language)
      return tailwind
    },
  })
}
