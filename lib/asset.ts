/**
 * Pridá `NEXT_PUBLIC_BASE_PATH` pred cestu k statickému súboru z `public/`.
 * Potrebné pre nasadenie do podadresára (napr. GitHub Pages: `/webte-resources`).
 *
 * @param path Cesta začínajúca lomkou, napr. `/vendor/tailwind-browser.js`.
 * @returns Cesta s prefixom, alebo nezmenená cesta, ak základná cesta nie je nastavená.
 */
export function asset(path: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "")
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}
