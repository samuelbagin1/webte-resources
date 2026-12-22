"use client"

import { usePathname } from "next/navigation"
import { createElement } from "react"
import { Check, GraduationCap } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { chapterHref, lessonHref, parseRoute, type NavChapter, type RouteInfo } from "@/lib/content/nav"
import { lessonState, type Progress } from "@/lib/progress"
import { cn } from "@/lib/utils"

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
        className="h-auto min-h-8 rounded-lg px-2 py-1.5 leading-5 text-muted-foreground data-active:font-medium data-active:text-sidebar-foreground [&>span:first-child]:min-w-0 [&>span:first-child]:flex-1 [&>span:first-child]:wrap-anywhere"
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
    <SidebarHeader className="h-16 justify-center">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            tooltip="Domov"
            // Ikona drží os ostatných ikon (stred zbaleného panela), takže pri zbaľovaní neposkočí.
            className="h-10 px-2 group-data-[collapsible=icon]:justify-center"
            render={<IntentLink href="/" />}
          >
            <GraduationCap />
            <span className="font-semibold group-data-[collapsible=icon]:sr-only">WEBTE</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  )
}

/**
 * Kapitola ako priečinok: ikona a názov sú odkazom na stránku kapitoly, lekcie
 * sú odsadené pod ňou. Po zbalení panela ostane ikona s tooltipom.
 */
function ChapterGroup({ chapter, route, progress }: { chapter: NavChapter; route: RouteInfo; progress: Progress }) {
  const current = route.kind !== "home" && route.chapter === chapter.slug
  return (
    <SidebarGroup className="py-1.5 group-data-[collapsible=icon]:py-0.5">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={chapter.title}
            isActive={current && route.kind === "chapter"}
            className={cn(
              "h-8 rounded-lg px-2 text-sidebar-foreground",
              current && "group-data-[collapsible=icon]:bg-sidebar-accent group-data-[collapsible=icon]:text-sidebar-foreground"
            )}
            render={<IntentLink href={chapterHref(chapter.slug)} />}
          >
            {createElement(chapterIcon(chapter.icon))}
            <span className="group-data-[collapsible=icon]:sr-only">
              {chapter.order}. {chapter.title}
            </span>
          </SidebarMenuButton>
          {/* Vodiaca čiara je pod stredom ikony kapitoly; text lekcie začína pri jej názve. */}
          <SidebarMenuSub className="mr-0 ml-4 translate-x-0 gap-0.5 border-sidebar-border py-0.5 pr-0 pl-2">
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
      </SidebarMenu>
    </SidebarGroup>
  )
}

/** Bočný panel s kapitolami a lekciami; po zbalení zostanú iba ikony kapitol. */
export function AppSidebar({ chapters }: { chapters: NavChapter[] }) {
  const route = parseRoute(usePathname())
  const progress = useProgress()
  return (
    <Sidebar collapsible="icon" className="group-data-[side=left]:border-r-0">
      {/* `contents`: orientačný bod bez vlastného boxu, rozloženie panela ostáva. */}
      <nav aria-label="Obsah kurzu" className="contents">
        <BrandHeader />
        <SidebarContent className="gap-0">
          {chapters.map((chapter) => (
            <ChapterGroup key={chapter.slug} chapter={chapter} route={route} progress={progress} />
          ))}
        </SidebarContent>
        <FooterLinks />
      </nav>
      <SidebarRail />
    </Sidebar>
  )
}
