"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function ThemeDebug() {
  const { theme, setTheme, systemTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div>Loading theme...</div>
  }

  return (
    <div className="fixed bottom-4 right-4 bg-background border rounded-lg p-4 text-xs max-w-xs">
      <h3 className="font-bold mb-2">Theme Debug</h3>
      <div className="space-y-1">
        <div>Theme: {theme}</div>
        <div>System: {systemTheme}</div>
        <div>Resolved: {resolvedTheme}</div>
        <div>HTML Class: {typeof document !== 'undefined' ? document.documentElement.className : 'SSR'}</div>
      </div>
      <div className="mt-2 space-x-1">
        <button 
          onClick={() => setTheme('light')}
          className="px-2 py-1 bg-blue-500 text-white rounded text-xs"
        >
          Light
        </button>
        <button 
          onClick={() => setTheme('dark')}
          className="px-2 py-1 bg-gray-800 text-white rounded text-xs"
        >
          Dark
        </button>
        <button 
          onClick={() => setTheme('system')}
          className="px-2 py-1 bg-green-500 text-white rounded text-xs"
        >
          System
        </button>
      </div>
    </div>
  )
}


