"use client"

import { Bot } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

const AI_PATH = "/pre-ai-asistentov/"

/** Päta bočného panela s odkazom na stránku o skille a nástrojoch pre AI asistentov. */
export function AiLink() {
  const active = usePathname() === AI_PATH
  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip="Pre AI asistentov"
            isActive={active}
            render={<Link href={AI_PATH} aria-current={active ? "page" : undefined} />}
          >
            <Bot />
            <span className="group-data-[collapsible=icon]:sr-only">Pre AI asistentov</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  )
}
