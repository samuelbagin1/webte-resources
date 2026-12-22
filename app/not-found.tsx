import type { Metadata } from "next"
import Link from "next/link"

import { ContentStart } from "@/components/shell/lesson-header"
import { PageBody, PageHeader } from "@/components/shell/page-layout"

export const metadata: Metadata = {
  title: "Stránka sa nenašla",
  description: "Na tejto adrese nie je žiadna stránka.",
}

export default function NotFound() {
  return (
    <PageBody>
      <ContentStart />
      <PageHeader eyebrow="404" title="Stránka sa nenašla" lead="Na tejto adrese nie je žiadna stránka." />
      <p>
        <Link href="/" className="text-primary underline underline-offset-4">
          Domovská stránka so zoznamom lekcií
        </Link>
      </p>
    </PageBody>
  )
}
