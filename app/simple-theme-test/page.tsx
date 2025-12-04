"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Sun, Moon, Monitor } from "lucide-react"
import { useEffect, useState } from "react"

export default function SimpleThemeTest() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold">Simple Theme Test</h1>
        
        <div className="space-y-4">
          <p>Current theme: <strong>{theme}</strong></p>
          
          <div className="flex gap-4">
            <Button onClick={() => setTheme("light")}>
              <Sun className="mr-2 h-4 w-4" />
              Light
            </Button>
            <Button onClick={() => setTheme("dark")}>
              <Moon className="mr-2 h-4 w-4" />
              Dark
            </Button>
            <Button onClick={() => setTheme("system")}>
              <Monitor className="mr-2 h-4 w-4" />
              System
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-primary text-primary-foreground rounded">
            Primary
          </div>
          <div className="p-4 bg-secondary text-secondary-foreground rounded">
            Secondary
          </div>
          <div className="p-4 bg-muted text-muted-foreground rounded">
            Muted
          </div>
          <div className="p-4 bg-accent text-accent-foreground rounded">
            Accent
          </div>
        </div>
      </div>
    </div>
  )
}


