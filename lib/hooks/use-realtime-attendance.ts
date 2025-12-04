"use client"

import { useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase"
import type { AttendanceRecord } from "@/lib/types"

interface RealtimeAttendanceData {
  currentAttendance: number
  todayAttendance: number
  weeklyAttendance: number
  serviceCapacity: number
  capacityPercentage: number
  recentCheckIns: AttendanceRecord[]
  attendanceByHour: { hour: string; count: number }[]
  attendanceByService: { service: string; count: number }[]
}

export function useRealtimeAttendance() {
  const [data, setData] = useState<RealtimeAttendanceData>({
    currentAttendance: 0,
    todayAttendance: 0,
    weeklyAttendance: 0,
    serviceCapacity: 200, // Default capacity
    capacityPercentage: 0,
    recentCheckIns: [],
    attendanceByHour: [],
    attendanceByService: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  const supabase = createClient()

  const fetchAttendanceData = useCallback(async () => {
    try {
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timed out after 15 seconds')), 15000)
      })

      const today = new Date().toISOString().split('T')[0]
      const startOfWeek = new Date()
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())
      const startOfWeekStr = startOfWeek.toISOString().split('T')[0]

      // Fetch today's attendance with timeout
      const todayPromise = supabase
        .from('attendance')
        .select('*')
        .gte('service_date', today)
        .order('created_at', { ascending: false })

      const { data: todayData, error: todayError } = await Promise.race([
        todayPromise,
        timeoutPromise
      ]) as any

      if (todayError) throw todayError

      // Fetch this week's attendance with timeout
      const weekPromise = supabase
        .from('attendance')
        .select('id')
        .gte('service_date', startOfWeekStr)
        .lte('service_date', today)

      const weekTimeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Week data request timed out')), 15000)
      })

      const { data: weekData, error: weekError } = await Promise.race([
        weekPromise,
        weekTimeoutPromise
      ]) as any

      if (weekError) throw weekError

      // Calculate current attendance (last 2 hours)
      const twoHoursAgo = new Date()
      twoHoursAgo.setHours(twoHoursAgo.getHours() - 2)
      
      const currentAttendance = todayData?.filter(record => 
        new Date(record.created_at) > twoHoursAgo
      ).length || 0

      // Group by hour for heatmap
      const attendanceByHour = Array.from({ length: 24 }, (_, i) => {
        const hour = i.toString().padStart(2, '0')
        const count = todayData?.filter(record => {
          const recordHour = new Date(record.created_at).getHours()
          return recordHour === i
        }).length || 0
        return { hour: `${hour}:00`, count }
      })

      // Group by service type
      const serviceGroups = todayData?.reduce((acc, record) => {
        const service = record.service_type || 'Unknown'
        acc[service] = (acc[service] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      const attendanceByService = Object.entries(serviceGroups).map(([service, count]) => ({
        service: service.replace('_', ' ').toUpperCase(),
        count
      }))

      const capacityPercentage = Math.round((currentAttendance / data.serviceCapacity) * 100)

      setData(prev => ({
        ...prev,
        currentAttendance,
        todayAttendance: todayData?.length || 0,
        weeklyAttendance: weekData?.length || 0,
        capacityPercentage,
        recentCheckIns: todayData?.slice(0, 10).map(record => ({
          ...record,
          member: null,
          visitor: null
        })) || [],
        attendanceByHour,
        attendanceByService
      }))

    } catch (error) {
      console.error('Error fetching attendance data:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch attendance data'
      
      if (errorMessage.includes('timed out')) {
        setError('Attendance data is taking too long to load. Please try again.')
      } else if (errorMessage.includes('permission') || errorMessage.includes('policy')) {
        setError('You may not have permission to view attendance data.')
      } else {
        setError(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }, [data.serviceCapacity, supabase])

  useEffect(() => {
    // Initial fetch
    fetchAttendanceData()

    // Set up real-time subscription
    const channel = supabase
      .channel('attendance-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance'
        },
        (payload) => {
          console.log('Attendance change detected:', payload)
          // Refetch data when attendance changes
          fetchAttendanceData()
        }
      )
      .subscribe((status) => {
        console.log('Subscription status:', status)
        setIsConnected(status === 'SUBSCRIBED')
      })

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchAttendanceData, supabase])

  // Refresh data every 30 seconds as fallback
  useEffect(() => {
    const interval = setInterval(fetchAttendanceData, 30000)
    return () => clearInterval(interval)
  }, [fetchAttendanceData])

  return {
    data,
    loading,
    error,
    isConnected,
    refresh: fetchAttendanceData
  }
}
