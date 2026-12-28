import type { Metadata } from "next"
import localFont from "next/font/local"

import "./globals.css"
import { AppShell } from "@/components/shell/app-shell"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toast"
import { getContentTree } from "@/lib/content"
import { asset } from "@/lib/asset"
import { toNavChapters } from "@/lib/content/nav"
import { PAGE_SWITCH_SCRIPT } from "@/lib/page-switch"
import { cn } from "@/lib/utils";

// Vlastné podmnožiny (latinka so slovenčinou a znaky použité v lekciách), pozri app/fonts/README.md.
const inter = localFont({
  src: "./fonts/inter-sk.woff2",
  weight: "400 700",
  variable: "--font-sans",
})

// Kód nie je na prvej obrazovke každej stránky, preto bez preloadu. Náhradné
// písmo je tiež monospace s rovnakou šírkou znaku, takže výmena nič neposunie.
const fontMono = localFont({
  src: "./fonts/fira-code-sk.woff2",
  weight: "400 700",
  variable: "--font-mono",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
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
      <head>
        {/* Pred prvým vykreslením, aby skrytý obsah a zbalený panel neblikli. */}
        <script dangerouslySetInnerHTML={{ __html: PAGE_SWITCH_SCRIPT }} />
        {/* Agent nájde textový opis webu aj z HTML ktorejkoľvek stránky. */}
        <link rel="alternate" type="text/plain" title="llms.txt" href={asset("/llms.txt")} />
      </head>
      <body>
        <ThemeProvider>
          <AppShell chapters={toNavChapters(getContentTree())}>{children}</AppShell>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
