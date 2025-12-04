"use client"

import { useMemo } from "react"
import Image from "next/image"
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, UserCheck, DollarSign, Calendar, TrendingUp, AlertCircle, BarChart3 } from "lucide-react"
import { useDashboardStats } from "@/lib/hooks/use-dashboard-stats"
import { Skeleton } from "@/components/ui/skeleton"
import { LiveAttendanceCounter } from "@/components/dashboard/live-attendance-counter"
import { LiveNotifications } from "@/components/dashboard/live-notifications"

export default function DashboardPage() {
  const { stats, loading, error } = useDashboardStats()

  const attendanceChartData = useMemo(() => {
    const week = stats?.thisWeekAttendance ?? 0
    const average = stats?.averageAttendance ?? 0
    const projected = Math.round(Math.max(week, average) * 1.15 || 50)

    return [
      { label: "This Week", value: week },
      { label: "30-Day Avg", value: average },
      { label: "Projected", value: projected },
    ]
  }, [stats])

  const memberGrowthData = useMemo(() => {
    const total = stats?.totalMembers ?? 0
    const active = stats?.activeMembers ?? 0
    const fresh = stats?.newMembersThisMonth ?? 0

    return [
      { label: "Active", value: active },
      { label: "New", value: fresh },
      { label: "Total", value: total },
    ]
  }, [stats])

  const formatCurrency = (amount: number) => `₵${amount.toLocaleString()}`

  const chartTickProps = { fill: "#475569", fontSize: 12 }
  const tooltipStyles = {
    background: "rgba(255,255,255,0.95)",
    borderRadius: 12,
    border: "1px solid rgba(15,23,42,0.08)",
    color: "#0f172a",
    boxShadow: "0 12px 30px rgba(15,23,42,0.08)",
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-[320px]" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="h-72">
          <CardContent className="flex h-full items-center justify-center">
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center gap-3 text-center">
              <AlertCircle className="h-10 w-10 text-destructive" />
              <p className="text-sm text-muted-foreground">Error loading dashboard: {error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border bg-muted/40">
            <Image src="/logo.png" alt="Kadosh Royal Ecclesia" width={48} height={48} className="h-10 w-10 object-contain" priority />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Live snapshot of engagement, attendance, and giving.</p>
          </div>
        </div>
        <Badge variant="secondary" className="w-fit gap-2">
          <span className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Live metrics
        </Badge>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold">{stats?.totalMembers ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-emerald-600">+{stats?.newMembersThisMonth ?? 0}</span> new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week&apos;s Attendance</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold">{stats?.thisWeekAttendance ?? 0}</div>
            <p className="text-xs text-muted-foreground">Average service: {stats?.averageAttendance ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Giving</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold">{formatCurrency(stats?.monthlyGiving ?? 0)}</div>
            <p className="text-xs text-muted-foreground">Faithful generosity this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold">{stats?.upcomingEvents ?? 0}</div>
            <p className="text-xs text-muted-foreground">Scheduled moments ahead</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="h-5 w-5 text-sky-500" />
                Attendance Momentum
              </CardTitle>
              <CardDescription>Comparing weekly performance with long-term averages.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={attendanceChartData} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" vertical={false} />
                <XAxis dataKey="label" tick={chartTickProps} axisLine={false} tickLine={false} />
                <YAxis tick={chartTickProps} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(15,23,42,0.04)" }} contentStyle={tooltipStyles} />
                <Bar dataKey="value" radius={[10, 10, 6, 6]} fill="url(#attendanceGradient)" />
                <defs>
                  <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
              </RechartsBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              Community Growth Snapshot
            </CardTitle>
            <CardDescription>Active discipleship across the house.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={memberGrowthData} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" vertical={false} />
                <XAxis dataKey="label" tick={chartTickProps} axisLine={false} tickLine={false} />
                <YAxis tick={chartTickProps} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(15,23,42,0.04)" }} contentStyle={tooltipStyles} />
                <Bar dataKey="value" radius={[10, 10, 6, 6]} fill="url(#growthGradient)" />
                <defs>
                  <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4ade80" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#16a34a" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
              </RechartsBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <LiveAttendanceCounter className="h-full" />
        <LiveNotifications className="h-full" />
      </section>

    </div>
  )
}
