"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/** Prepínač témy: svetlá, tmavá alebo podľa systému. */
export function ThemeToggle() {
  const { setTheme } = useTheme()
  return (
    <DropdownMenu onAction={(value) => setTheme(String(value))}>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="icon" aria-label="Zmeniť tému" className="rounded-full bg-raised shadow-raised" />}
      >
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem value="light">
          <Sun /> Svetlá
        </DropdownMenuItem>
        <DropdownMenuItem value="dark">
          <Moon /> Tmavá
        </DropdownMenuItem>
        <DropdownMenuItem value="system">
          <Monitor /> Systém
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
