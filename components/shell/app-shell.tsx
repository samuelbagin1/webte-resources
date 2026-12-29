"use client"

import { usePathname } from "next/navigation"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { NavChapter } from "@/lib/content/nav"
import { sidebarSwitch } from "@/lib/page-switch"

import { AgentBridge } from "./agent/agent-bridge"
import { AppSidebar } from "./app-sidebar"
import { ProgressTracker } from "./progress/progress-tracker"
import { useStepLink } from "./step-link/use-step-link"
import { usePageSwitch } from "./switches/use-page-switch"

/** Rám aplikácie: bočný panel + obsah. Panel mení iba používateľ; stav prežije prechod na inú stránku aj obnovenie. */
export function AppShell({ chapters, children }: { chapters: NavChapter[]; children: React.ReactNode }) {
  const pathname = usePathname()
  useStepLink(pathname)
  const open = usePageSwitch(sidebarSwitch)
  return (
    <SidebarProvider open={open} onOpenChange={sidebarSwitch.set}>
      <AgentBridge chapters={chapters} />
      <ProgressTracker chapters={chapters} />
      {/* Prvá zastávka Tab: obíde bočný panel a hornú lištu. */}
      <a
        href="#obsah"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg border bg-background px-3 py-2 text-sm text-foreground focus:translate-y-0"
      >
        Preskočiť na obsah
      </a>
      <AppSidebar chapters={chapters} />
      <SidebarInset className="min-w-0">{children}</SidebarInset>
    </SidebarProvider>
  )
}
