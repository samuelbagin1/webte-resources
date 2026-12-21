import type { ReactNode } from "react"

/**
 * Spoločná vrstva nad náhľadom pre prekrytia. Odsadenie 1 px zodpovedá okraju
 * iframe, takže súradnice z iframe sedia presne. Nereaguje na myš a je skrytá
 * pre čítače: každé prekrytie má textovú podobu pod náhľadom.
 */
export function PreviewLayer({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden
      data-slot="preview-layer"
      className="pointer-events-none absolute inset-px overflow-hidden rounded-lg"
    >
      {children}
    </div>
  )
}
