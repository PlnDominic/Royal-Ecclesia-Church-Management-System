"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Users,
  Calendar,
  DollarSign,
  MessageSquare,
  UserCheck,
  BarChart3,
  Settings,
  Home,
  UserPlus,
  AlertTriangle,
  User,
  LogOut,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { auth } from "@/lib/supabase"

const sidebarNavItems = [
  {
    title: "Home",
    href: "/",
    icon: Home,
  },
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Members",
    href: "/members",
    icon: Users,
  },
  {
    title: "Member Portal",
    href: "/member-portal",
    icon: User,
  },
  {
    title: "Visitors",
    href: "/visitors",
    icon: UserPlus,
  },
  {
    title: "Attendance",
    href: "/attendance",
    icon: UserCheck,
  },
  {
    title: "Absent Members",
    href: "/absent-members",
    icon: AlertTriangle,
  },
  {
    title: "Giving",
    href: "/giving",
    icon: DollarSign,
  },
  {
    title: "Events",
    href: "/events",
    icon: Calendar,
  },
  {
    title: "Follow-ups",
    href: "/follow-ups",
    icon: MessageSquare,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    try {
      setSigningOut(true)
      const { error } = await auth.signOut()
      if (error) throw error
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      })
      window.dispatchEvent(new Event("kre-profile-updated"))
      router.push("/auth")
      router.refresh()
    } catch (error) {
      console.error("Error signing out:", error)
      toast({
        title: "Sign out failed",
        description: error instanceof Error ? error.message : "Unable to sign out at this time.",
        variant: "destructive",
      })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className={cn("pb-12 w-64", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="space-y-1">
            {sidebarNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={cn(
                  "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors relative overflow-hidden",
                  pathname === item.href 
                    ? "bg-accent text-accent-foreground" 
                    : "hover:bg-accent hover:text-accent-foreground text-muted-foreground",
                )}
              >
                {pathname === item.href && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500 rounded-l-lg" 
                       style={{
                         boxShadow: '0 0 20px rgba(34, 197, 94, 0.9), 0 0 40px rgba(34, 197, 94, 0.6), 0 0 60px rgba(34, 197, 94, 0.3), 0 0 80px rgba(34, 197, 94, 0.1)'
                       }}>
                  </div>
                )}
                <item.icon className="mr-2 h-4 w-4" />
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="px-3">
        <div className="border-t pt-3">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {signingOut ? "Signing out..." : "Sign out"}
          </Button>
        </div>
      </div>
    </div>
  )
}
