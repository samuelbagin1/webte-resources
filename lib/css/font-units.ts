/** Prepočet veľkosti písma v px na `rem`, `em` a najbližšiu triedu Tailwindu. */

/** Predvolená veľkosť písma koreňa `html` v prehliadači. */
export const ROOT_PX = 16

/** Triedy veľkosti písma v Tailwinde v px (pri koreni 16 px). */
export const TAILWIND_SIZES = [
  { name: "text-xs", px: 12 },
  { name: "text-sm", px: 14 },
  { name: "text-base", px: 16 },
  { name: "text-lg", px: 18 },
  { name: "text-xl", px: 20 },
  { name: "text-2xl", px: 24 },
  { name: "text-3xl", px: 30 },
  { name: "text-4xl", px: 36 },
  { name: "text-5xl", px: 48 },
] as const

/** Najbližšia trieda; pri rovnakej vzdialenosti menšia. */
function nearest(px: number) {
  return TAILWIND_SIZES.reduce((best, size) =>
    Math.abs(size.px - px) < Math.abs(best.px - px) ? size : best
  )
}

/** Tá istá veľkosť vo všetkých jednotkách; `parentPx` je písmo rodiča. */
export function fontUnits(px: number, parentPx: number) {
  const tailwind = nearest(px)
  return {
    rem: px / ROOT_PX,
    em: px / parentPx,
    tailwind,
    exact: tailwind.px === px,
  }
}
