import type { Metadata } from "next"

import { InstallSection, SkillSection } from "@/components/shell/ai/skill-sections"
import { WebMcpSections } from "@/components/shell/ai/webmcp-sections"
import { HeaderTools } from "@/components/shell/header-tools"
import { LessonHeader } from "@/components/shell/lesson-header"
import { PageBody, PageHeader } from "@/components/shell/page-layout"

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
      <PageBody className="leading-7">
        <PageHeader eyebrow="/pre-ai-asistentov" title={TITLE} lead={metadata.description} />
        <div className="flex min-w-0 flex-col gap-12 text-muted-foreground">
          <SkillSection />
          <InstallSection />
          <WebMcpSections />
        </div>
      </PageBody>
    </>
  )
}
