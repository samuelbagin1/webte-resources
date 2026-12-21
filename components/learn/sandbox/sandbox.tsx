"use client"

import type { Ref } from "react"

type Props = {
  iframeRef: Ref<HTMLIFrameElement>
  srcdoc: string
  title: string
  className?: string
}

/** Iba vykreslí izolovaný iframe (`allow-scripts` bez `allow-same-origin`); správy rieši `useSandbox`. */
export function Sandbox({ iframeRef, srcdoc, title, className }: Props) {
  return (
    <iframe
      key={srcdoc}
      ref={iframeRef}
      title={title}
      sandbox="allow-scripts"
      srcDoc={srcdoc}
      className={className}
    />
  )
}
