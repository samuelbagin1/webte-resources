"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { GraduationCap } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { chapterHref, lessonHref, parseRoute, type NavChapter } from "@/lib/content/nav"

import { AiLink } from "./ai-link"
import { chapterIcon } from "./icon-map"

/** Bočný panel s kapitolami a lekciami; po zbalení zostanú iba ikony kapitol. */
export function AppSidebar({ chapters }: { chapters: NavChapter[] }) {
  const route = parseRoute(usePathname())
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Domov" render={<Link href="/" />}>
              <GraduationCap />
              <span className="font-semibold group-data-[collapsible=icon]:sr-only">
                WEBTE
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {chapters.map((chapter) => {
                const Icon = chapterIcon(chapter.icon)
                const current = route.kind !== "home" && route.chapter === chapter.slug
                return (
                  <SidebarMenuItem key={chapter.slug}>
                    <SidebarMenuButton
                      tooltip={chapter.title}
                      isActive={current && route.kind === "chapter"}
                      render={<Link href={chapterHref(chapter.slug)} />}
                    >
                      <Icon />
                      <span>
                        {chapter.order}. {chapter.title}
                      </span>
                    </SidebarMenuButton>
                    <SidebarMenuSub>
                      {chapter.lessons.map((lesson) => (
                        <SidebarMenuSubItem key={lesson.slug}>
                          <SidebarMenuSubButton
                            isActive={route.kind === "lesson" && current && route.lesson === lesson.slug}
                            render={<Link href={lessonHref(chapter.slug, lesson.slug)} />}
                          >
                            <span>{lesson.title}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <AiLink />
      <SidebarRail />
    </Sidebar>
  )
}
