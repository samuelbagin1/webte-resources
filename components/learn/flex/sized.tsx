/** Biele okno ukážky. */
export const frame = "rounded-lg border bg-white p-2 text-sm text-black"
/** Sivý flex kontajner. */
export const list = "flex gap-2 bg-[#e5e7eb]"
/** Modrá položka. */
export const item = "border border-[#1d4ed8] bg-[#bfdbfe] py-1"

/** Názov položky a jej nameraná šírka. */
export function Sized({ name, width }: { name: string; width?: number }) {
  return (
    <>
      <span className="block">{name}</span>
      <span className="block font-mono text-xs whitespace-nowrap">
        {width} px
      </span>
    </>
  )
}
