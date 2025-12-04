"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/ui/theme-toggle"

export default function TestThemePage() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Theme Test Page</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p><strong>Current Theme:</strong> {theme || "Loading..."}</p>
            </div>
            
            <div className="flex gap-2 items-center">
              <Button onClick={() => setTheme("light")}>Light</Button>
              <Button onClick={() => setTheme("dark")}>Dark</Button>
              <ThemeToggle />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-card text-card-foreground border rounded-lg">
                <h3 className="font-semibold">Card</h3>
                <p className="text-muted-foreground">This is a card with theme colors</p>
              </div>
              <div className="p-4 bg-accent text-accent-foreground border rounded-lg">
                <h3 className="font-semibold">Accent</h3>
                <p className="text-muted-foreground">This is an accent card</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}