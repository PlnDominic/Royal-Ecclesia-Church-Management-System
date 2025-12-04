"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { SimpleThemeToggle } from "@/components/ui/simple-theme-toggle"
import { Sun, Moon } from "lucide-react"
import { useEffect, useState } from "react"

export default function DebugTogglePage() {
  const { theme, setTheme, systemTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-4">Loading theme debug...</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold">Toggle Button Debug</h1>
        
        {/* Current Theme Status */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Current Theme Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Theme:</p>
              <p className="text-lg font-bold">{theme || "undefined"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Theme:</p>
              <p className="text-lg font-bold">{systemTheme || "undefined"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Resolved Theme:</p>
              <p className="text-lg font-bold">{resolvedTheme || "undefined"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">HTML Class:</p>
              <p className="text-lg font-bold">
                {typeof document !== 'undefined' ? document.documentElement.className : "SSR"}
              </p>
            </div>
          </div>
        </div>

        {/* Theme Toggle Component */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Theme Toggle Component</h2>
          <div className="flex items-center space-x-4">
            <SimpleThemeToggle />
            <span className="text-sm text-muted-foreground">Simple ThemeToggle (cycle button) - Click to toggle between light and dark themes</span>
          </div>
        </div>

        {/* Manual Theme Buttons */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Manual Theme Controls</h2>
          <div className="flex space-x-4">
            <Button onClick={() => setTheme("light")} variant="outline">
              <Sun className="mr-2 h-4 w-4" />
              Light
            </Button>
            <Button onClick={() => setTheme("dark")} variant="outline">
              <Moon className="mr-2 h-4 w-4" />
              Dark
            </Button>
          </div>
        </div>

        {/* Debug Information */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Debug Information</h2>
          <div className="space-y-2 text-sm">
            <p><strong>Mounted:</strong> {mounted ? "Yes" : "No"}</p>
            <p><strong>Theme Provider:</strong> {typeof useTheme === 'function' ? "Available" : "Not Available"}</p>
            <p><strong>setTheme Function:</strong> {typeof setTheme === 'function' ? "Available" : "Not Available"}</p>
            <p><strong>Current URL:</strong> {typeof window !== 'undefined' ? window.location.href : "SSR"}</p>
          </div>
        </div>

        {/* Test Content */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Theme Test Content</h2>
          <div className="space-y-4">
            <p className="text-foreground">This text should change color with theme</p>
            <div className="bg-primary text-primary-foreground p-4 rounded">
              Primary background test
            </div>
            <div className="bg-secondary text-secondary-foreground p-4 rounded">
              Secondary background test
            </div>
            <div className="bg-muted text-muted-foreground p-4 rounded">
              Muted background test
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
