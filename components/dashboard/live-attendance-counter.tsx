"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, TrendingUp, Clock, Wifi, WifiOff, RefreshCw } from "lucide-react"
import { useRealtimeAttendance } from "@/lib/hooks/use-realtime-attendance"
import { cn } from "@/lib/utils"

interface LiveAttendanceCounterProps {
  className?: string
}

export function LiveAttendanceCounter({ className }: LiveAttendanceCounterProps) {
  const { data, loading, error, isConnected, refresh } = useRealtimeAttendance()

  const getCapacityColor = (percentage: number) => {
    if (percentage >= 90) return "text-red-500"
    if (percentage >= 75) return "text-orange-500"
    if (percentage >= 50) return "text-yellow-500"
    return "text-green-500"
  }

  const getCapacityStatus = (percentage: number) => {
    if (percentage >= 100) return { label: "At Capacity", variant: "destructive" as const }
    if (percentage >= 90) return { label: "Nearly Full", variant: "destructive" as const }
    if (percentage >= 75) return { label: "High", variant: "secondary" as const }
    if (percentage >= 50) return { label: "Moderate", variant: "outline" as const }
    return { label: "Low", variant: "default" as const }
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading live data...</span>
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
            <p className="font-medium">Failed to load live data</p>
            <Button onClick={refresh} variant="outline" size="sm" className="mt-2">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const capacityStatus = getCapacityStatus(data.capacityPercentage)

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Live Attendance
              <Badge 
                variant={isConnected ? "default" : "destructive"}
                className="ml-2"
              >
                {isConnected ? (
                  <>
                    <Wifi className="h-3 w-3 mr-1" />
                    Live
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3 mr-1" />
                    Offline
                  </>
                )}
              </Badge>
            </CardTitle>
            <CardDescription>
              Real-time attendance tracking
            </CardDescription>
          </div>
          <Button onClick={refresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Attendance */}
        <div className="text-center">
          <div className="text-4xl font-bold mb-2">
            <span className={cn("transition-colors", getCapacityColor(data.capacityPercentage))}>
              {data.currentAttendance}
            </span>
            <span className="text-2xl text-muted-foreground ml-2">
              / {data.serviceCapacity}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Badge variant={capacityStatus.variant}>
              {capacityStatus.label}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {data.capacityPercentage}% capacity
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={cn(
              "h-3 rounded-full transition-all duration-500",
              data.capacityPercentage >= 90 ? "bg-red-500" :
              data.capacityPercentage >= 75 ? "bg-orange-500" :
              data.capacityPercentage >= 50 ? "bg-yellow-500" : "bg-green-500"
            )}
            style={{ width: `${Math.min(data.capacityPercentage, 100)}%` }}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {data.todayAttendance}
            </div>
            <div className="text-sm text-muted-foreground">
              Today's Total
            </div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {data.weeklyAttendance}
            </div>
            <div className="text-sm text-muted-foreground">
              This Week
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        {data.recentCheckIns.length > 0 && (
          <div>
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Check-ins
            </h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {data.recentCheckIns.slice(0, 5).map((record, index) => {
                const isMember = !!record.user_id
                return (
                  <div
                    key={record.id}
                    className="flex items-center justify-between text-sm p-2 bg-muted/30 rounded"
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        isMember ? "bg-blue-500" : "bg-green-500"
                      )} />
                      <span className="font-medium">
                        {isMember ? "Member" : "Visitor"} Check-in
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {isMember ? "Member" : "Visitor"}
                      </Badge>
                    </div>
                    <span className="text-muted-foreground">
                      {new Date(record.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Service Distribution */}
        {data.attendanceByService.length > 0 && (
          <div>
            <h4 className="font-medium mb-3 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              By Service Type
            </h4>
            <div className="space-y-2">
              {data.attendanceByService.map((service, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{service.service}</span>
                  <Badge variant="outline">{service.count}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
