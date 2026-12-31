"use client"

import { useState, type ReactNode } from "react"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

/** Props rozloženia scény. */
export type SceneLayoutProps = {
  /** Horná časť: panel kódu. */
  code: ReactNode
  /** Dolná časť: náhľad, ovládače a vizualizér. */
  result: ReactNode
  /** Úzky panel vpravo: zmeny a vysvetlenie. */
  aside: ReactNode
  /** Vizualizér a ovládanie v paneli vpravo nad zmenami; panel je potom širší. */
  tools?: ReactNode
  /** Usporiadanie kódu; pri viacerých blokoch je scéna vyššia a kód v nej dostane väčší podiel. */
  codeLayout?: keyof typeof ROWS
}

/** Oblasť nástrojov: strom DOM, navigátor, konzola. */
function Tools({ children, className }: { children: ReactNode; className: string }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Nástroje ukážky"
      data-slot="scene-tools"
      className={cn("@container min-w-0", className)}
    >
      <div className="flex min-w-0 flex-col gap-2">{children}</div>
    </div>
  )
}

const TALL = "[--scene-height:clamp(50rem,100svh-11rem,60rem)]"
/** Podiel kódu v percentách výšky; každé rozloženie si ťahaný pomer pamätá zvlášť. */
const ROWS = {
  tabs: { autoSaveId: "scene-rows", code: 42, height: "[--scene-height:clamp(40rem,100svh-11rem,60rem)]" },
  columns: { autoSaveId: "scene-rows-tall", code: 62, height: TALL },
  lab: { autoSaveId: "scene-rows-lab", code: 48, height: TALL },
  stacked: { autoSaveId: "scene-rows-stacked", code: 48, height: TALL },
}

/**
 * Šírka panela je v mriežke, nie na paneli: prehliadač kreslí kód skôr, než
 * príde zvyšok HTML, a bez rezervovaného stĺpca by kód po príchode panela uskočil.
 */
const COLUMNS = {
  notes: "@3xl:grid-cols-[minmax(0,1fr)_18rem]",
  tools: "@3xl:grid-cols-[minmax(0,1fr)_22rem] @5xl:grid-cols-[minmax(0,1fr)_26rem]",
}

function Desktop({ code, result, aside, tools, codeLayout = "tabs" }: SceneLayoutProps) {
  const rows = ROWS[codeLayout]
  return (
    <div className={cn("@container", rows.height)}>
      <div
        className={cn(
          "flex flex-col @3xl:grid @3xl:h-(--scene-height) @3xl:grid-rows-[minmax(0,1fr)]",
          tools ? COLUMNS.tools : COLUMNS.notes
        )}
      >
        <div className="h-(--scene-height) min-w-0 shrink-0 @3xl:h-full">
          <ResizablePanelGroup orientation="vertical" autoSaveId={rows.autoSaveId}>
            <ResizablePanel id="kod" defaultSize={rows.code} minSize={20}>
              <div
                role="region"
                aria-label="Kód"
                data-slot="scene-code"
                className="h-full overflow-hidden rounded-t-xl bg-inset @3xl:rounded-tr-none"
              >
                {code}
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Zmeniť výšku panelov" />
            <ResizablePanel id="vysledok" defaultSize={100 - rows.code} minSize={30}>
              <div
                tabIndex={0}
                role="region"
                aria-label="Výsledok"
                className="h-full overflow-auto px-4 py-3"
              >
                {result}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
        <div className="flex min-w-0 flex-col border-t @3xl:border-t-0 @3xl:border-l">
          {tools && <Tools className="border-b p-3 @3xl:min-h-0 @3xl:flex-1 @3xl:overflow-auto">{tools}</Tools>}
          <div
            tabIndex={0}
            role="region"
            aria-label="Zmeny a vysvetlenie"
            data-slot="scene-aside"
            className={cn(
              "flex flex-col gap-3 p-4 @3xl:overflow-auto",
              tools ? "@3xl:max-h-[45%] @3xl:shrink-0" : "@3xl:min-h-0 @3xl:flex-1"
            )}
          >
            {aside}
          </div>
        </div>
      </div>
    </div>
  )
}

function Mobile({ code, result, aside, tools }: SceneLayoutProps) {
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
        {tools && <Tools className="mt-2">{tools}</Tools>}
        <div
          role="region"
          aria-label="Zmeny a vysvetlenie"
          data-slot="scene-aside"
          className="mt-3 flex flex-col gap-3 border-t pt-3"
        >
          {aside}
        </div>
      </TabsContent>
    </Tabs>
  )
}

/**
 * Rozloženie scény: od 768 px kód hore a výsledok dole s ťahateľným deličom
 * (pomer sa pamätá v `localStorage`) a vpravo úzky panel zmien a vysvetlenia na
 * celú výšku. S `tools` je panel širší a delí sa: hore nástroje, dole zmeny. Keď je scéna užšia než 48 rem, panel ide pod výsledok; mení to iba
 * CSS, takže sa iframe nepripája znova. Na mobile sú záložky [Kód | Výsledok];
 * obe ostávajú pripojené, aby iframe neprišiel o stav.
 */
export function SceneLayout(props: SceneLayoutProps) {
  return useIsMobile() ? <Mobile {...props} /> : <Desktop {...props} />
}
