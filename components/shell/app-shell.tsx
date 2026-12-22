"use client"

import { usePathname } from "next/navigation"
import { useState } from "react"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { parseRoute, type NavChapter } from "@/lib/content/nav"

import { AgentBridge } from "./agent/agent-bridge"
import { AppSidebar } from "./app-sidebar"
import { ProgressTracker } from "./progress/progress-tracker"
import { useStepLink } from "./step-link/use-step-link"

/** Panel je v lekciách predvolene zbalený, na domovskej a kapitolových stránkach rozbalený. */
function isOpenByDefault(pathname: string): boolean {
  return parseRoute(pathname).kind !== "lesson"
}

/** Rám aplikácie: bočný panel + obsah. Pri prechode medzi typmi stránok obnoví predvolený stav panela. */
export function AppShell({ chapters, children }: { chapters: NavChapter[]; children: React.ReactNode }) {
  const pathname = usePathname()
  useStepLink(pathname)
  const kind = parseRoute(pathname).kind
  const [open, setOpen] = useState(isOpenByDefault(pathname))
  const [lastKind, setLastKind] = useState(kind)
  if (kind !== lastKind) {
    setLastKind(kind)
    setOpen(isOpenByDefault(pathname))
  }
  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <AgentBridge chapters={chapters} />
      <ProgressTracker chapters={chapters} />
      <AppSidebar chapters={chapters} />
      <SidebarInset className="min-w-0">{children}</SidebarInset>
    </SidebarProvider>
  )
}
