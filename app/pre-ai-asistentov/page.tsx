import type { Metadata } from "next"

import { InstallSection, SkillSection } from "@/components/shell/ai/skill-sections"
import { WebMcpSections } from "@/components/shell/ai/webmcp-sections"
import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"

const TITLE = "Pre AI asistentov"

export const metadata: Metadata = {
  title: TITLE,
  description: "Ako nainštalovať skill webte-tutor a čo smie agent v prehliadači.",
}

export default function Page() {
  return (
    <>
      <LessonHeader chapter={{ slug: "pre-ai-asistentov", title: TITLE }}>
        <HeaderTools />
      </LessonHeader>
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8 p-6 leading-7">
        <h1 className="text-2xl font-semibold text-foreground">{TITLE}</h1>
        <SkillSection />
        <InstallSection />
        <WebMcpSections />
      </div>
    </>
  )
}
