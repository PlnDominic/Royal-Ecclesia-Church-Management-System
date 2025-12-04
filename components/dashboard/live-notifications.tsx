"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bell, Users, AlertTriangle, CheckCircle, X, Clock, UserCheck } from "lucide-react"
import { useRealtimeAttendance } from "@/lib/hooks/use-realtime-attendance"
import { cn } from "@/lib/utils"

interface LiveNotificationsProps {
  className?: string
}

interface Notification {
  id: string
  type: 'checkin' | 'capacity' | 'milestone' | 'system'
  title: string
  message: string
  timestamp: Date
  isRead: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
}

export function LiveNotifications({ className }: LiveNotificationsProps) {
  const { data, loading, error } = useRealtimeAttendance()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [previousAttendance, setPreviousAttendance] = useState(0)

  useEffect(() => {
    // Generate notifications based on attendance changes
    if (data.currentAttendance !== previousAttendance) {
      const difference = data.currentAttendance - previousAttendance
      
      if (difference > 0) {
        // New check-ins
        for (let i = 0; i < difference; i++) {
          addNotification({
            type: 'checkin',
            title: 'New Check-in',
            message: 'Someone has checked into the service',
            priority: 'medium'
          })
        }
      }

      // Capacity alerts
      const capacityPercentage = (data.currentAttendance / data.serviceCapacity) * 100
      
      if (capacityPercentage >= 100) {
        addNotification({
          type: 'capacity',
          title: 'Service at Capacity',
          message: 'The service has reached full capacity. Consider overflow seating.',
          priority: 'urgent'
        })
      } else if (capacityPercentage >= 90 && previousAttendance < data.serviceCapacity * 0.9) {
        addNotification({
          type: 'capacity',
          title: 'Service Nearly Full',
          message: 'The service is 90% full. Prepare overflow seating.',
          priority: 'high'
        })
      }

      // Milestone notifications
      if (data.currentAttendance > 0 && data.currentAttendance % 10 === 0 && data.currentAttendance !== previousAttendance) {
        addNotification({
          type: 'milestone',
          title: 'Attendance Milestone',
          message: `Reached ${data.currentAttendance} attendees!`,
          priority: 'low'
        })
      }

      setPreviousAttendance(data.currentAttendance)
    }
  }, [data.currentAttendance, data.serviceCapacity, previousAttendance])

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      isRead: false
    }

    setNotifications(prev => [newNotification, ...prev.slice(0, 49)]) // Keep last 50 notifications
    setUnreadCount(prev => prev + 1)

    // Auto-remove low priority notifications after 5 minutes
    if (notification.priority === 'low') {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== newNotification.id))
      }, 5 * 60 * 1000)
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    ))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    setUnreadCount(0)
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => {
      const notification = prev.find(n => n.id === id)
      if (notification && !notification.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
      return prev.filter(n => n.id !== id)
    })
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'checkin':
        return <UserCheck className="h-4 w-4" />
      case 'capacity':
        return <AlertTriangle className="h-4 w-4" />
      case 'milestone':
        return <CheckCircle className="h-4 w-4" />
      case 'system':
        return <Bell className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const priorityAccent: Record<Notification['priority'], string> = {
    urgent: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-sky-500',
    low: 'bg-emerald-500',
  }

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - timestamp.getTime()) / 1000)
    
    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    return `${Math.floor(diffInSeconds / 86400)}d ago`
  }

  return (
    <Card className={className}>
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-slate-500" />
              Live Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </CardTitle>
            <CardDescription>Real-time alerts and updates.</CardDescription>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          )}
        </div>
        <div className="grid gap-4 rounded-2xl border bg-muted/30 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Today&apos;s check-ins</p>
              <p className="text-lg font-semibold">{notifications.filter(n => n.type === 'checkin').length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Capacity alerts</p>
              <p className="text-lg font-semibold">{notifications.filter(n => n.type === 'capacity').length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Milestones</p>
              <p className="text-lg font-semibold">{notifications.filter(n => n.type === 'milestone').length}</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed">
            <div className="text-center">
              <Bell className="mx-auto mb-2 h-6 w-6 animate-pulse text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading notifications...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-destructive/40 bg-destructive/10">
            <p className="text-sm font-medium text-destructive">Failed to load notifications</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed">
            <Bell className="mb-3 h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium">No notifications</p>
            <p className="text-xs text-muted-foreground">Live updates will appear here as activity happens.</p>
          </div>
        ) : (
          <ScrollArea className="h-96 rounded-2xl border">
            <div className="space-y-3 p-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "relative overflow-hidden rounded-xl border bg-card/70 p-4 shadow-sm transition hover:shadow-md",
                    !notification.isRead && "border-slate-400/60 shadow-sm"
                  )}
                >
                  <span className={cn("absolute left-0 top-0 h-full w-1", priorityAccent[notification.priority])} />
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-1 items-start gap-3">
                      <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold leading-none">{notification.title}</h4>
                          <Badge variant="outline" className="text-[11px] capitalize tracking-wide">
                            {notification.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{notification.message}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatTimeAgo(notification.timestamp)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => markAsRead(notification.id)}
                          className="h-7 w-7"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeNotification(notification.id)}
                        className="h-7 w-7"
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}






















