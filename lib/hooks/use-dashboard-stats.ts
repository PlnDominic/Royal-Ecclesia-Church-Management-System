"use client"

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export interface DashboardStats {
  totalMembers: number
  activeMembers: number
  newMembersThisMonth: number
  thisWeekAttendance: number
  averageAttendance: number
  monthlyGiving: number
  pendingFollowUps: number
  upcomingEvents: number
}

// Cache for dashboard stats
let statsCache: { data: DashboardStats | null; timestamp: number } = { data: null, timestamp: 0 }
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(statsCache.data)
  const [loading, setLoading] = useState(!statsCache.data)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    // Check cache first
    if (statsCache.data && Date.now() - statsCache.timestamp < CACHE_DURATION) {
      setStats(statsCache.data)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timed out after 30 seconds')), 30000)
      })

      // Get current month and week dates
      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay())

      // Fetch all stats in parallel with timeout
      const statsPromise = Promise.all([
        // Total members
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true),

        // Active members (last 30 days)
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true)
          .gte('last_login_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),

        // New members this month
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfMonth.toISOString()),

        // This week's attendance
        supabase
          .from('attendance')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'PRESENT')
          .gte('service_date', startOfWeek.toISOString()),

        // Attendance data for average calculation
        supabase
          .from('attendance')
          .select('service_date, status')
          .eq('status', 'PRESENT')
          .gte('service_date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),

        // Monthly giving
        supabase
          .from('giving')
          .select('amount')
          .gte('transaction_date', startOfMonth.toISOString()),

        // Upcoming events
        supabase
          .from('events')
          .select('*', { count: 'exact', head: true })
          .gte('event_date', now.toISOString())
      ])

      const [
        { count: totalMembers },
        { count: activeMembers },
        { count: newMembersThisMonth },
        { count: thisWeekAttendance },
        { data: attendanceData },
        { data: givingData },
        { count: upcomingEvents }
      ] = await Promise.race([statsPromise, timeoutPromise]) as any

      // Calculate average attendance
      const attendanceByDate = attendanceData?.reduce((acc: Record<string, number>, record) => {
        const date = record.service_date
        acc[date] = (acc[date] || 0) + 1
        return acc
      }, {}) || {}

      const averageAttendance = Object.keys(attendanceByDate).length > 0 
        ? Math.round(Object.values(attendanceByDate).reduce((sum, count) => sum + count, 0) / Object.keys(attendanceByDate).length)
        : 0

      // Calculate monthly giving
      const monthlyGiving = givingData?.reduce((sum, record) => sum + Number(record.amount), 0) || 0

      // For now, set pending follow-ups to 0 (this would need a follow-ups table)
      const pendingFollowUps = 0

      const newStats = {
        totalMembers: totalMembers || 0,
        activeMembers: activeMembers || 0,
        newMembersThisMonth: newMembersThisMonth || 0,
        thisWeekAttendance: thisWeekAttendance || 0,
        averageAttendance,
        monthlyGiving,
        pendingFollowUps,
        upcomingEvents: upcomingEvents || 0
      }

      // Update cache
      statsCache = { data: newStats, timestamp: Date.now() }
      setStats(newStats)
    } catch (err) {
      console.error('Error fetching dashboard stats:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch dashboard statistics'
      
      // Provide more helpful error messages
      if (errorMessage.includes('timed out')) {
        setError('Dashboard is taking too long to load. Please check your connection and try again.')
      } else if (errorMessage.includes('permission') || errorMessage.includes('policy')) {
        setError('You may not have permission to view dashboard statistics. Please contact your administrator.')
      } else {
        setError(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return { stats, loading, error }
}

