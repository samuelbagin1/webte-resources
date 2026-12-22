"use client"

import { BookA, Bot } from "lucide-react"
import { usePathname } from "next/navigation"

import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { GLOSSARY_PATH } from "@/lib/content/nav"

import { IntentLink } from "./intent-link"

const LINKS = [
  { href: GLOSSARY_PATH, title: "Glosár", Icon: BookA },
  { href: "/pre-ai-asistentov/", title: "Pre AI asistentov", Icon: Bot },
]

/** Päta bočného panela: glosár a stránka o skille a nástrojoch pre AI asistentov. */
export function FooterLinks() {
  const pathname = usePathname()
  return (
    <SidebarFooter>
      <SidebarMenu>
        {LINKS.map(({ href, title, Icon }) => {
          const active = pathname === href
          return (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                tooltip={title}
                isActive={active}
                className="rounded-lg px-2 text-muted-foreground data-active:text-sidebar-foreground"
                render={<IntentLink href={href} aria-current={active ? "page" : undefined} />}
              >
                <Icon />
                <span className="group-data-[collapsible=icon]:sr-only">{title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarFooter>
  )
}
