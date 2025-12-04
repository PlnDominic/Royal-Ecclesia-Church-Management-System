"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Users, 
  UserCheck, 
  Calendar, 
  DollarSign, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  TrendingUp, 
  Activity,
  Church,
  Heart,
  BookOpen,
  Music
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { cn } from "@/lib/utils"

interface LiveOverviewProps {
  className?: string
}

interface LiveData {
  totalMembers: number
  activeMembers: number
  newMembersToday: number
  visitorsToday: number
  totalAttendance: number
  currentServiceAttendance: number
  weeklyGiving: number
  monthlyGiving: number
  upcomingEvents: number
  recentActivities: Array<{
    id: string
    type: 'checkin' | 'member' | 'giving' | 'event' | 'visitor'
    title: string
    description: string
    timestamp: Date
    icon: string
  }>
  serviceStats: Array<{
    service: string
    attendance: number
    capacity: number
    percentage: number
  }>
  memberEngagement: {
    activeMinistries: number
    spiritualMilestones: number
    familyConnections: number
    skillsTracked: number
  }
}

export function LiveOverview({ className }: LiveOverviewProps) {
  const [data, setData] = useState<LiveData>({
    totalMembers: 0,
    activeMembers: 0,
    newMembersToday: 0,
    visitorsToday: 0,
    totalAttendance: 0,
    currentServiceAttendance: 0,
    weeklyGiving: 0,
    monthlyGiving: 0,
    upcomingEvents: 0,
    recentActivities: [],
    serviceStats: [],
    memberEngagement: {
      activeMinistries: 0,
      spiritualMilestones: 0,
      familyConnections: 0,
      skillsTracked: 0
    }
  })
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const supabase = createClient()

  useEffect(() => {
    fetchLiveData()
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchLiveData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchLiveData = async () => {
    try {
      setLoading(true)
      const today = new Date().toISOString().split('T')[0]
      const startOfWeek = new Date()
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())
      const startOfWeekStr = startOfWeek.toISOString().split('T')[0]
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      const startOfMonthStr = startOfMonth.toISOString().split('T')[0]

      // Fetch all data in parallel
      const [
        membersResult,
        attendanceResult,
        givingResult,
        eventsResult,
        activitiesResult,
        ministriesResult,
        milestonesResult,
        connectionsResult,
        skillsResult
      ] = await Promise.all([
        // Members data
        supabase
          .from('profiles')
          .select('id, created_at, status')
          .gte('created_at', startOfMonthStr),
        
        // Today's attendance
        supabase
          .from('attendance')
          .select('id, user_id, visitor_id, service_type, created_at')
          .gte('service_date', today),
        
        // Giving data
        supabase
          .from('giving')
          .select('amount, created_at')
          .gte('created_at', startOfWeekStr),
        
        // Upcoming events
        supabase
          .from('events')
          .select('id, title, start_date')
          .gte('start_date', today)
          .order('start_date'),
        
        // Recent activities (last 24 hours)
        supabase
          .from('attendance')
          .select('id, user_id, visitor_id, created_at')
          .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
          .order('created_at', { ascending: false })
          .limit(10),
        
        // Ministries
        supabase
          .from('member_ministries')
          .select('id')
          .eq('is_active', true),
        
        // Spiritual milestones
        supabase
          .from('spiritual_milestones')
          .select('id')
          .gte('created_at', startOfMonthStr),
        
        // Family connections
        supabase
          .from('family_connections')
          .select('id'),
        
        // Member skills
        supabase
          .from('member_skills')
          .select('id')
      ])

      // Process the data
      const members = membersResult.data || []
      const attendance = attendanceResult.data || []
      const giving = givingResult.data || []
      const events = eventsResult.data || []
      const activities = activitiesResult.data || []

      const totalMembers = members.length
      const activeMembers = members.filter(m => m.status === 'active').length
      const newMembersToday = members.filter(m => 
        new Date(m.created_at).toISOString().split('T')[0] === today
      ).length

      const visitorsToday = attendance.filter(a => a.visitor_id).length
      const totalAttendance = attendance.length
      const currentServiceAttendance = attendance.filter(a => {
        const twoHoursAgo = new Date()
        twoHoursAgo.setHours(twoHoursAgo.getHours() - 2)
        return new Date(a.created_at) > twoHoursAgo
      }).length

      const weeklyGiving = giving.reduce((sum, g) => sum + (g.amount || 0), 0)
      const monthlyGiving = giving.filter(g => 
        new Date(g.created_at) >= new Date(startOfMonthStr)
      ).reduce((sum, g) => sum + (g.amount || 0), 0)

      // Process recent activities
      const recentActivities = activities.map(activity => {
        const isMember = !!activity.user_id
        const isVisitor = !!activity.visitor_id
        const isCheckin = true

        return {
          id: activity.id,
          type: isMember ? 'checkin' : 'visitor' as const,
          title: isMember ? 'Member Check-in' : 'Visitor Check-in',
          description: isMember ? 'A member checked into service' : 'A visitor checked into service',
          timestamp: new Date(activity.created_at),
          icon: isMember ? '👤' : '👥'
        }
      })

      // Service stats
      const serviceGroups = attendance.reduce((acc, record) => {
        const service = record.service_type || 'Unknown'
        if (!acc[service]) {
          acc[service] = { count: 0, capacity: 200 }
        }
        acc[service].count++
        return acc
      }, {} as Record<string, { count: number; capacity: number }>)

      const serviceStats = Object.entries(serviceGroups).map(([service, stats]) => ({
        service: service.replace('_', ' ').toUpperCase(),
        attendance: stats.count,
        capacity: stats.capacity,
        percentage: Math.round((stats.count / stats.capacity) * 100)
      }))

      setData({
        totalMembers,
        activeMembers,
        newMembersToday,
        visitorsToday,
        totalAttendance,
        currentServiceAttendance,
        weeklyGiving,
        monthlyGiving,
        upcomingEvents: events.length,
        recentActivities,
        serviceStats,
        memberEngagement: {
          activeMinistries: ministriesResult.data?.length || 0,
          spiritualMilestones: milestonesResult.data?.length || 0,
          familyConnections: connectionsResult.data?.length || 0,
          skillsTracked: skillsResult.data?.length || 0
        }
      })

      setLastUpdated(new Date())
    } catch (error) {
      console.error('Error fetching live data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'checkin': return <UserCheck className="h-4 w-4" />
      case 'member': return <Users className="h-4 w-4" />
      case 'giving': return <DollarSign className="h-4 w-4" />
      case 'event': return <Calendar className="h-4 w-4" />
      case 'visitor': return <Heart className="h-4 w-4" />
      default: return <Activity className="h-4 w-4" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'checkin': return 'text-blue-500 bg-blue-50'
      case 'member': return 'text-green-500 bg-green-50'
      case 'giving': return 'text-yellow-500 bg-yellow-50'
      case 'event': return 'text-purple-500 bg-purple-50'
      case 'visitor': return 'text-pink-500 bg-pink-50'
      default: return 'text-gray-500 bg-gray-50'
    }
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <Activity className="h-6 w-6 animate-pulse" />
            <span className="ml-2">Loading live data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Service</p>
                <p className="text-2xl font-bold text-blue-600">{data.currentServiceAttendance}</p>
                <p className="text-xs text-muted-foreground">attending now</p>
              </div>
              <Church className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Total</p>
                <p className="text-2xl font-bold text-green-600">{data.totalAttendance}</p>
                <p className="text-xs text-muted-foreground">check-ins</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">New Members</p>
                <p className="text-2xl font-bold text-purple-600">{data.newMembersToday}</p>
                <p className="text-xs text-muted-foreground">this month</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Weekly Giving</p>
                <p className="text-2xl font-bold text-yellow-600">₵{data.weeklyGiving.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">this week</p>
              </div>
              <DollarSign className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Live Activity Feed
          </CardTitle>
          <CardDescription>
            Real-time updates from your church community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-3">
              {data.recentActivities.length > 0 ? (
                data.recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center gap-3 p-3 rounded-lg border"
                  >
                    <div className={cn(
                      "p-2 rounded-full",
                      getActivityColor(activity.type)
                    )}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {activity.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Service Performance */}
      {data.serviceStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Service Performance
            </CardTitle>
            <CardDescription>
              Attendance across different services today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.serviceStats.map((service, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{service.service}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {service.attendance} / {service.capacity}
                      </span>
                      <Badge variant="outline">
                        {service.percentage}%
                      </Badge>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={cn(
                        "h-2 rounded-full transition-all duration-500",
                        service.percentage >= 90 ? "bg-red-500" :
                        service.percentage >= 75 ? "bg-orange-500" :
                        service.percentage >= 50 ? "bg-yellow-500" : "bg-green-500"
                      )}
                      style={{ width: `${Math.min(service.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Member Engagement */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Member Engagement
          </CardTitle>
          <CardDescription>
            Community involvement and spiritual growth
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {data.memberEngagement.activeMinistries}
              </div>
              <div className="text-xs text-muted-foreground">Active Ministries</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {data.memberEngagement.spiritualMilestones}
              </div>
              <div className="text-xs text-muted-foreground">Milestones This Month</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {data.memberEngagement.familyConnections}
              </div>
              <div className="text-xs text-muted-foreground">Family Connections</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {data.memberEngagement.skillsTracked}
              </div>
              <div className="text-xs text-muted-foreground">Skills Tracked</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Last Updated */}
      <div className="text-center text-xs text-muted-foreground">
        Last updated: {lastUpdated.toLocaleTimeString()}
      </div>
    </div>
  )
}






















