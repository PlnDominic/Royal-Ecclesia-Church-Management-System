"use client"

import { usePathname } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { useEffect, useState, memo } from "react"

interface ConditionalLayoutProps {
  children: React.ReactNode
}

const ConditionalLayout = memo(function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  const isHomePage = pathname === "/"
  const isMinimalRoute = pathname?.startsWith("/attendance/scan")
  const isAuthRoute = pathname?.startsWith("/auth") || pathname === "/signup" || pathname === "/signin" || pathname === "/forgot-password"

  useEffect(() => {
    setMounted(true)
  }, [])

  // Always render the same structure on server and client
  // Use CSS to hide/show elements instead of conditional rendering
  if (isHomePage || isMinimalRoute || isAuthRoute) {
    // Landing page - no sidebar, no header
    return <>{children}</>
  }

  // All other pages - with header and sidebar
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block fixed left-0 top-16 h-[calc(100vh-4rem)] border-r bg-background z-40">
          <Sidebar />
        </aside>
        {/* Main Content */}
        <main className="flex-1 lg:ml-64">
          <div className="container mx-auto p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
})

export { ConditionalLayout }

