"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, User, Settings } from "lucide-react"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUser } from "@/lib/hooks/use-current-user"

function getInitials(nameOrEmail: string | null | undefined) {
  if (!nameOrEmail) return "US"
  const cleaned = nameOrEmail.trim()
  if (!cleaned) return "US"
  const parts = cleaned.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length === 0) return "US"
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
  return initials.toUpperCase() || "US"
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const { profile, loading } = useCurrentUser()

  const userInitials = getInitials(profile?.fullName ?? profile?.email)
  const userName = profile?.fullName || profile?.email || "User"
  const avatarUrl =
    profile?.profilePhotoUrl ||
    (profile?.rawUser?.user_metadata?.picture as string | undefined) ||
    (profile?.rawUser?.user_metadata?.avatar_url as string | undefined) ||
    null
  const userEmail = profile?.email || ""
  const avatarSrc = avatarUrl ?? "/logo.png"

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 p-2">
            <Image src="/logo.png" alt="Kadosh Royal Ecclesia" width={28} height={28} className="h-7 w-auto" priority />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">Kadosh Royal</span>
            <span className="text-lg font-bold">Ecclesia Platform</span>
          </div>
        </Link>


        <div className="ml-auto flex items-center space-x-4">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Menu */}
          {loading ? (
            <Skeleton className="h-8 w-8 rounded-full" />
          ) : profile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 rounded-full px-2 py-1">
                  <Avatar className="h-9 w-9 border border-border">
                    <AvatarImage src={avatarSrc} alt={profile?.profilePhotoAlt ?? userName} />
                    <AvatarFallback>{userInitials}</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium text-foreground md:inline-block">{userName}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-60" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userName}</p>
                    {userEmail ? (
                      <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
                    ) : null}
                    {profile.role ? (
                      <p className="text-xs leading-none text-muted-foreground">{profile.role}</p>
                    ) : null}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={`/members/${profile.id}`}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <nav className="flex flex-col space-y-2">
                <div className="flex items-center mb-6">
                  <span className="mr-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 p-2">
                    <Image src="/logo.png" alt="Kadosh Royal Ecclesia" width={24} height={24} className="h-6 w-auto" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold">Kadosh Royal Ecclesia</h2>
                    <p className="text-xs text-muted-foreground">Church Management Platform</p>
                  </div>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
