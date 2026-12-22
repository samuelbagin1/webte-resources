import type { Metadata } from "next"
import Link from "next/link"

import { ContentStart } from "@/components/shell/lesson-header"

export const metadata: Metadata = {
  title: "Stránka sa nenašla",
  description: "Na tejto adrese nie je žiadna stránka.",
}

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <ContentStart />
      <h1 className="text-2xl font-semibold text-foreground">Stránka sa nenašla</h1>
      <p className="leading-7">Na tejto adrese nie je žiadna stránka.</p>
      <p>
        <Link href="/" className="text-primary underline underline-offset-4">
          Domovská stránka so zoznamom lekcií
        </Link>
      </p>
    </div>
  )
}
