"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { RenderingInspection } from "@/lib/rendering/inspection"
import { ariaFacts, readerText } from "@/lib/rendering/results"

function useSpeech(root: RefObject<HTMLElement | null>) {
  const playing = useRef<SpeechSynthesisUtterance | null>(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const stop = () => {
      if (!playing.current) return
      playing.current = null
      window.speechSynthesis?.cancel()
    }
    const scene = root.current?.closest("[data-scene]") ?? root.current
    const observer = typeof IntersectionObserver !== "undefined" && scene
      ? new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop() })
      : undefined
    if (scene) observer?.observe(scene)
    const onVisibility = () => { if (document.hidden) stop() }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      observer?.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      stop()
    }
  }, [root])

  function speak(text: string) {
    const synth = window.speechSynthesis
    if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
      setMessage("Prehliadač nepodporuje čítanie nahlas.")
      return
    }
    const voice = synth.getVoices().find((item) => /^sk(?:-|_|$)/i.test(item.lang))
    if (!voice) {
      setMessage("Slovenský hlas nie je dostupný. Po načítaní hlasov môžeš skúsiť znova.")
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = "sk-SK"
    utterance.voice = voice
    const finish = (error = "") => {
      if (playing.current !== utterance) return
      playing.current = null
      setMessage(error)
    }
    utterance.onend = () => finish()
    utterance.onerror = () => finish("Čítanie nahlas sa nepodarilo.")
    if (playing.current) synth.cancel()
    playing.current = utterance
    setMessage("")
    synth.speak(utterance)
  }

  return { speak, message }
}

/** Výkladový odhad oznámenia a voliteľné hlasové prehratie po kliknutí. */
export function ReaderPreview({ snapshot }: { snapshot: RenderingInspection }) {
  const facts = ariaFacts(snapshot)
  const text = readerText(snapshot)
  const root = useRef<HTMLElement>(null)
  const speech = useSpeech(root)
  return (
    <section ref={root} aria-label="Čo prečíta čítačka" className="min-w-0 space-y-2 rounded-xl border bg-card p-3 text-xs">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h3 className="font-semibold">Čo prečíta čítačka</h3>
        <Badge variant="outline">odhad</Badge>
      </div>
      <p className="text-sm font-medium wrap-anywhere" data-reader-text>{text}</p>
      <dl className="flex flex-wrap gap-x-3 gap-y-1" aria-label="Údaje z prvku">
        <div><dt className="inline">Rola · </dt><dd className="inline font-mono">{facts.role}</dd></div>
        <div><dt className="inline">Názov · </dt><dd className="inline">{facts.name}</dd></div>
        <div><dt className="inline">Fokus cez Tab · </dt><dd className="inline">{facts.tab}</dd></div>
      </dl>
      <p>Enter / medzerník · {facts.native ? "vyvolajú kliknutie" : "nevyvolajú kliknutie"}</p>
      <p>Rola vychádza z atribútu alebo značky, názov z označenia alebo textu tlačidla. Čítačky sa môžu líšiť.</p>
      <Button type="button" size="sm" variant="outline" onClick={() => speech.speak(text)}>Prečítaj nahlas</Button>
      <p role="status" className="empty:hidden">{speech.message}</p>
    </section>
  )
}
