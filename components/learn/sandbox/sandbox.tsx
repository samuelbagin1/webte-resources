"use client"

import type { CSSProperties, Ref } from "react"

type Props = {
  iframeRef: Ref<HTMLIFrameElement>
  srcdoc: string
  title: string
  className?: string
  style?: CSSProperties
}

/** Iba vykreslí izolovaný iframe (`allow-scripts` bez `allow-same-origin`); správy rieši `useSandbox`. */
export function Sandbox({ iframeRef, srcdoc, title, className, style }: Props) {
  return (
    <iframe
      key={srcdoc}
      ref={iframeRef}
      title={title}
      sandbox="allow-scripts"
      srcDoc={srcdoc}
      className={className}
      style={style}
    />
  )
}
