import {
  BookOpen,
  Braces,
  Code,
  FileCode,
  Globe,
  Layout,
  Palette,
  Server,
  Shapes,
  type LucideIcon,
} from "lucide-react"

/** Ikony povolené v `_meta.json` (`icon`); iné názvy padnú na `BookOpen`. */
const ICONS: Record<string, LucideIcon> = {
  "book-open": BookOpen,
  braces: Braces,
  code: Code,
  "file-code": FileCode,
  globe: Globe,
  layout: Layout,
  palette: Palette,
  server: Server,
  shapes: Shapes,
}

/** Vráti ikonu podľa názvu z `_meta.json`, alebo predvolenú. */
export function chapterIcon(name?: string): LucideIcon {
  return (name && ICONS[name]) || BookOpen
}
