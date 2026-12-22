/** Statické súbory falošného API v `public/api/`, spoločný zdroj pre lekcie. */

import { readFileSync } from "node:fs"
import { join } from "node:path"

import { asset } from "@/lib/asset"

/** Adresa súboru v `public/api/` vrátane základnej cesty nasadenia. */
export const apiUrl = (name: string): string => asset(`/api/${name}`)

/** Text súboru tak, ako ho server pošle (číta sa pri builde). */
export const apiText = (name: string): string =>
  readFileSync(join(process.cwd(), "public", "api", name), "utf8")

/** Koreň webu so základnou cestou, napríklad pre `path` cookie. */
export const siteRoot = (): string => asset("/")
