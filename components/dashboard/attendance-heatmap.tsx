"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"
import { useRealtimeAttendance } from "@/lib/hooks/use-realtime-attendance"
import { cn } from "@/lib/utils"

interface AttendanceHeatmapProps {
  className?: string
}

export function AttendanceHeatmap({ className }: AttendanceHeatmapProps) {
  const { data, loading, error } = useRealtimeAttendance()

  const getIntensityColor = (count: number, maxCount: number) => {
    if (maxCount === 0) return "bg-gray-100"
    
    const intensity = count / maxCount
    if (intensity >= 0.8) return "bg-red-500"
    if (intensity >= 0.6) return "bg-orange-500"
    if (intensity >= 0.4) return "bg-yellow-500"
    if (intensity >= 0.2) return "bg-green-400"
    return "bg-green-200"
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <BarChart3 className="h-8 w-8 animate-pulse mx-auto mb-2" />
              <p className="text-muted-foreground">Loading heatmap data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="text-center text-red-500">
            <p className="font-medium">Failed to load heatmap data</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const maxCount = Math.max(...data.attendanceByHour.map(h => h.count), 1)
  const currentHour = new Date().getHours()

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Attendance Heatmap
        </CardTitle>
        <CardDescription>
          Hourly attendance patterns for today
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-3xl border bg-muted/20 p-6">
          <div className="grid grid-cols-12 gap-3">
            {data.attendanceByHour.map((hour, index) => {
              const hourNum = Number.parseInt(hour.hour.split(":")[0])
              const isCurrentHour = hourNum === currentHour
              const isFutureHour = hourNum > currentHour

              return (
                <div key={index} className="space-y-2 text-center">
                  <div className="text-xs font-medium text-muted-foreground">{hour.hour}</div>
                  <div
                    className={cn(
                      "mx-auto h-16 w-full rounded-xl border bg-slate-100 transition-all duration-300",
                      getIntensityColor(hour.count, maxCount),
                      isCurrentHour && "ring-2 ring-sky-400 ring-offset-2",
                      isFutureHour && "opacity-60",
                      hour.count === 0 && "bg-slate-200"
                    )}
                    title={`${hour.hour}: ${hour.count} check-ins`}
                  />
                  <div className="text-xs font-semibold text-slate-600">{hour.count}</div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border bg-card/70 p-4">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Intensity legend</h4>
          <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-gray-200" />
              No data
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-green-200" />
              Very low
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-green-400" />
              Low
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-yellow-500" />
              Medium
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-orange-500" />
              High
            </div>
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full bg-red-500" />
              Very high
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card/70 p-4 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Peak hour volume</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-600">
              {Math.max(...data.attendanceByHour.map((h) => h.count))}
            </p>
          </div>
          <div className="rounded-2xl border bg-card/70 p-4 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Average per hour</p>
            <p className="mt-2 text-2xl font-semibold text-sky-600">
              {Math.round(data.attendanceByHour.reduce((sum, h) => sum + h.count, 0) / 24)}
            </p>
          </div>
          <div className="rounded-2xl border bg-card/70 p-4 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Active hours today</p>
            <p className="mt-2 text-2xl font-semibold text-purple-600">
              {data.attendanceByHour.filter((h) => h.count > 0).length}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}






















