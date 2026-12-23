// @deprecated — dark mode is forced globally since the redesign base PR.
// This component is no longer rendered anywhere in the app. Kept for reference
// until the cleanup PR removes it (and possibly `next-themes` from package.json
// once `components/ui/sonner.tsx` stops importing `useTheme`).
"use client"

import { useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"

function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => observer.disconnect()
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark")
}

function getServerSnapshot() {
  return false
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  function toggle() {
    document.documentElement.classList.toggle("dark")
  }

  return (
    <Button variant="ghost" size="sm" onClick={toggle} aria-label="Toggle theme">
      {dark ? "☀️" : "🌙"}
    </Button>
  )
}
