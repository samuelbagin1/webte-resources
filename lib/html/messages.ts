/** Slovenské oznámenia pre čítač obrazovky pri presúvaní blokov. */

/** Udalosť presunu, ako ju dáva `createTransfer`. */
export interface MoveMessage {
  type: "grab" | "move" | "drop" | "cancel"
  label: string
  list: string
  position: number
  total: number
}

/** Veta o kroku presunu; `list` je názov cieľového kontajnera. */
export function moveMessage({
  type,
  label,
  list,
  position,
  total,
}: MoveMessage): string {
  const where = `${list}, pozícia ${position} z ${total}`
  switch (type) {
    case "grab":
      return `Uchopené: ${label}. Teraz v ${where}. Šípky hore a dole menia poradie, vľavo a vpravo kontajner, medzera pustí, Escape zruší.`
    case "move":
      return `${label}: ${where}.`
    case "drop":
      return `Pustené: ${label} do ${where}.`
    case "cancel":
      return `Presun zrušený. ${label} je späť v ${where}.`
  }
}
