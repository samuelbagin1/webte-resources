"use client"

import { usePathname } from "next/navigation"
import { Check, GraduationCap } from "lucide-react"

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
import { lessonState } from "@/lib/progress"

import { FooterLinks } from "./footer-links"
import { chapterIcon } from "./icon-map"
import { IntentLink } from "./intent-link"
import { useProgress } from "./progress/use-progress"

/**
 * Lekcia v paneli. Dlhý názov sa zalomí (celý je vidieť aj bez myši) a dokončená
 * lekcia má ikonu s textom pre čítačku. Miesto pre ikonu je vyhradené vždy.
 */
function LessonItem({ href, title, active, finished }: { href: string; title: string; active: boolean; finished: boolean }) {
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        isActive={active}
        className="h-auto min-h-7 py-1 [&>span:first-child]:min-w-0 [&>span:first-child]:flex-1 [&>span:first-child]:wrap-anywhere"
        render={<IntentLink href={href} />}
      >
        <span>{title}</span>
        <span className="flex w-4 shrink-0 justify-end">
          {finished && (
            <>
              <Check aria-hidden="true" className="size-4" />
              <span className="sr-only">, dokončená</span>
            </>
          )}
        </span>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  )
}

/** Hlavička panela s odkazom na úvodnú stránku. */
function BrandHeader() {
  return (
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" tooltip="Domov" render={<IntentLink href="/" />}>
            <GraduationCap />
            <span className="font-semibold group-data-[collapsible=icon]:sr-only">WEBTE</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  )
}

/** Bočný panel s kapitolami a lekciami; po zbalení zostanú iba ikony kapitol. */
export function AppSidebar({ chapters }: { chapters: NavChapter[] }) {
  const route = parseRoute(usePathname())
  const progress = useProgress()
  return (
    <Sidebar collapsible="icon">
      {/* `contents`: orientačný bod bez vlastného boxu, rozloženie panela ostáva. */}
      <nav aria-label="Obsah kurzu" className="contents">
        <BrandHeader />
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
                        render={<IntentLink href={chapterHref(chapter.slug)} />}
                      >
                        <Icon />
                        <span>
                          {chapter.order}. {chapter.title}
                        </span>
                      </SidebarMenuButton>
                      <SidebarMenuSub>
                        {chapter.lessons.map((lesson) => (
                          <LessonItem
                            key={lesson.slug}
                            href={lessonHref(chapter.slug, lesson.slug)}
                            title={lesson.title}
                            active={route.kind === "lesson" && current && route.lesson === lesson.slug}
                            finished={lessonState(progress, `${chapter.slug}/${lesson.slug}`) === "finished"}
                          />
                        ))}
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <FooterLinks />
      </nav>
      <SidebarRail />
    </Sidebar>
  )
}
