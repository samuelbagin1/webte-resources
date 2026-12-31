import type { HighlighterCore, ThemeRegistration } from "shiki/core"

/** Podporované jazyky; ostatné Shiki nenačíta (menší balík). */
export type HighlightLang = "html" | "css" | "javascript" | "json" | "http"

/**
 * Jeden token zvýrazneného riadku.
 * `vars` obsahuje CSS premenné `--shiki-light` a `--shiki-dark`, takže farbu
 * vyberie CSS podľa témy a bez prepočítania v JS.
 */
export interface HighlightToken {
  content: string
  vars: Record<string, string>
}

/** Tokeny po riadkoch: pole riadkov, každý riadok je pole tokenov. */
export type HighlightLine = HighlightToken[]

/**
 * Témy `github-light-high-contrast` a `github-dark-high-contrast`: kontrast tokenov
 * aspoň 4,5 : 1 aj na zvýraznených riadkoch v oboch režimoch. Pozadie témy sa nepoužíva, pozadie
 * panelu určujú sémantické tokeny aplikácie.
 */
const THEMES = { light: "github-light-high-contrast", dark: "github-dark-high-contrast" } as const

/** Vlastnosti (`uzol.parentNode`) majú v témach farbu bežného textu; dostanú modrú, ktorú témy dávajú konštantám. */
const PROPERTY_COLORS = { light: "#023b95", dark: "#91cbff" } as const

function withProperties(theme: ThemeRegistration, foreground: string): ThemeRegistration {
  const property = { scope: ["variable.other.property", "variable.other.object.property"], settings: { foreground } }
  return { ...theme, tokenColors: [...(theme.tokenColors ?? []), property] }
}

let highlighterPromise: Promise<HighlighterCore> | null = null

/**
 * Vráti jedinú inštanciu zvýrazňovača. Vytvorí sa pri prvom volaní;
 * jazyky a témy sa importujú dynamicky, aby boli v samostatných chunkoch.
 */
function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= (async () => {
    // Aj samotné jadro Shiki sa načíta až tu, nie so stránkou.
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] =
      await Promise.all([
        import("shiki/core"),
        import("shiki/engine/javascript"),
      ])
    return createHighlighterCore({
      engine: createJavaScriptRegexEngine(),
      themes: [
        import("@shikijs/themes/github-light-high-contrast").then((m) => withProperties(m.default, PROPERTY_COLORS.light)),
        import("@shikijs/themes/github-dark-high-contrast").then((m) => withProperties(m.default, PROPERTY_COLORS.dark)),
      ],
      langs: [
        import("@shikijs/langs/html"),
        import("@shikijs/langs/css"),
        import("@shikijs/langs/javascript"),
        import("@shikijs/langs/json"),
        import("@shikijs/langs/http"),
      ],
    })
  })()
  return highlighterPromise
}

/**
 * Zvýrazní kód a vráti tokeny po riadkoch (počet riadkov = počet `\n` + 1),
 * aby sa dali riadky neskôr označovať ako nové, zmenené alebo stlmené.
 *
 * @param code zdrojový kód
 * @param lang jazyk kódu
 */
export async function highlightToTokens(
  code: string,
  lang: HighlightLang,
): Promise<HighlightLine[]> {
  const highlighter = await getHighlighter()
  const { tokens } = highlighter.codeToTokens(code, {
    lang,
    themes: THEMES,
    defaultColor: false,
  })
  return tokens.map((line) =>
    line.map((token) => ({
      content: token.content,
      vars: (token.htmlStyle as Record<string, string> | undefined) ?? {},
    })),
  )
}
