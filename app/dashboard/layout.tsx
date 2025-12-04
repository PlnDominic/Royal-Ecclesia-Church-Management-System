"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { auth } from "@/lib/supabase"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const checkAuth = async () => {
      try {
        const { session, error: sessionError } = await auth.getCurrentSession()
        
        if (!isMounted) return

        if (sessionError) {
          console.error("[dashboard-layout] Session error:", sessionError)
          setError("Authentication error. Please sign in again.")
          router.push("/auth")
          return
        }

        if (!session) {
          console.log("[dashboard-layout] No session found, redirecting to auth")
          router.push("/auth")
          return
        }

        console.log("[dashboard-layout] Session verified, user authenticated")
        setIsLoading(false)
      } catch (err) {
        console.error("[dashboard-layout] Auth check failed:", err)
        if (isMounted) {
          setError("Failed to verify authentication. Please try again.")
          setIsLoading(false)
        }
      }
    }

    checkAuth()

    return () => {
      isMounted = false
    }
  }, [router])

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-[320px]" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">Authentication Error</h2>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={() => router.push("/auth")}>
              Return to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
