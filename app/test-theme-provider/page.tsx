"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export default function TestThemeProvider() {
  const { theme, setTheme, systemTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    console.log('Theme provider mounted')
    console.log('Initial theme:', theme)
    console.log('System theme:', systemTheme)
    console.log('Resolved theme:', resolvedTheme)
  }, [])

  useEffect(() => {
    if (mounted) {
      console.log('Theme changed to:', theme)
      console.log('Resolved theme:', resolvedTheme)
    }
  }, [theme, resolvedTheme, mounted])

  if (!mounted) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <h1 className="text-2xl font-bold mb-4">Theme Provider Test</h1>
      
      <div className="space-y-4">
        <div>
          <strong>Current Theme:</strong> {theme}
        </div>
        <div>
          <strong>System Theme:</strong> {systemTheme}
        </div>
        <div>
          <strong>Resolved Theme:</strong> {resolvedTheme}
        </div>
        <div>
          <strong>HTML Class:</strong> {typeof document !== 'undefined' ? document.documentElement.className : 'SSR'}
        </div>
        
        <div className="space-x-2">
          <button 
            onClick={() => setTheme('light')}
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Set Light
          </button>
          <button 
            onClick={() => setTheme('dark')}
            className="px-4 py-2 bg-gray-800 text-white rounded"
          >
            Set Dark
          </button>
          <button 
            onClick={() => setTheme('system')}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            Set System
          </button>
        </div>
        
        <div className="mt-8 p-4 bg-card text-card-foreground rounded border">
          <h2 className="text-lg font-semibold mb-2">Theme Test Content</h2>
          <p>This card should change colors based on the theme.</p>
        </div>
      </div>
    </div>
  )
}


