import { Cheatsheet } from "@/components/learn/cheatsheet"
import { Quiz } from "@/components/learn/quiz"
import { Scene } from "@/components/learn/scene"

import { prose } from "./prose"

/**
 * Komponenty dostupné v každej MDX lekcii bez importu: `Scene`, `Quiz`,
 * `Cheatsheet` a štýl prózy (h2, h3, p, ul, ol, li, code, a).
 */
export const mdxComponents = { ...prose, Scene, Quiz, Cheatsheet }
