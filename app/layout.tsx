import type { Metadata } from "next"
import { Fira_Code, Inter } from "next/font/google"

import "./globals.css"
import { AppShell } from "@/components/shell/app-shell"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"
import { getContentTree } from "@/lib/content"
import { toNavChapters } from "@/lib/content/nav"
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const fontMono = Fira_Code({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: { default: "WEBTE", template: "%s · WEBTE" },
  description: "Interaktívne lekcie z webových technológií.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="sk"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}
    >
      <body>
        <ThemeProvider>
          <AppShell chapters={toNavChapters(getContentTree())}>{children}</AppShell>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
