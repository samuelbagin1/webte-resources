"use client"

import { useState, type ReactNode } from "react"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useIsMobile } from "@/hooks/use-mobile"

/** Props rozloženia scény. */
export type SceneLayoutProps = {
  /** Ľavá strana: panel kódu. */
  code: ReactNode
  /** Pravá strana: náhľad, zmeny, vysvetlenie. */
  result: ReactNode
}

function Desktop({ code, result }: SceneLayoutProps) {
  return (
    <ResizablePanelGroup
      autoSaveId="scene-layout"
      className="h-[36rem]"
    >
      <ResizablePanel id="kod" defaultSize={40} minSize={25}>
        <div
          tabIndex={0}
          role="region"
          aria-label="Kód"
          data-slot="scene-code"
          className="h-full overflow-auto rounded-tl-xl bg-inset"
        >
          {code}
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Zmeniť šírku panelov" />
      <ResizablePanel id="vysledok" defaultSize={60} minSize={30}>
        <div
          tabIndex={0}
          role="region"
          aria-label="Výsledok"
          className="h-full overflow-auto p-4"
        >
          {result}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

function Mobile({ code, result }: SceneLayoutProps) {
  const [tab, setTab] = useState("kod")
  return (
    <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="p-2">
      <TabsList aria-label="Zobrazenie scény" className="w-full">
        <TabsTrigger value="kod">Kód</TabsTrigger>
        <TabsTrigger value="vysledok">Výsledok</TabsTrigger>
      </TabsList>
      <TabsContent value="kod" keepMounted>
        {code}
      </TabsContent>
      <TabsContent value="vysledok" keepMounted>
        {result}
      </TabsContent>
    </Tabs>
  )
}

/**
 * Rozloženie scény: na šírke od 768 px dva panely 40 : 60 s ťahateľným
 * deličom (šírka sa pamätá v `localStorage`), na mobile záložky [Kód | Výsledok].
 * Obe záložky ostávajú pripojené, aby iframe neprišiel o stav.
 */
export function SceneLayout(props: SceneLayoutProps) {
  return useIsMobile() ? <Mobile {...props} /> : <Desktop {...props} />
}
