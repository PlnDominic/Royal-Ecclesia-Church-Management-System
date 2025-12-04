"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface ReportData {
  id: string
  title: string
  type: 'attendance' | 'giving' | 'members' | 'events' | 'followups' | 'financial'
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  generatedAt: string
  status: 'ready' | 'generating' | 'failed'
  size: string
  downloadUrl?: string
}

export interface AnalyticsData {
  attendance: {
    total: number
    average: number
    growth: number
    trend: 'up' | 'down' | 'stable'
  }
  giving: {
    total: number
    average: number
    growth: number
    trend: 'up' | 'down' | 'stable'
  }
  members: {
    total: number
    new: number
    growth: number
    trend: 'up' | 'down' | 'stable'
  }
  events: {
    total: number
    upcoming: number
    completed: number
    trend: 'up' | 'down' | 'stable'
  }
}

export function useReports() {
  const [reports, setReports] = useState<ReportData[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)

      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

      // Fetch all analytics data in parallel
      const [
        { count: totalMembers },
        { count: newMembersThisMonth },
        { count: newMembersLastMonth },
        { count: totalAttendance },
        { data: attendanceData },
        { data: givingData },
        { count: totalEvents },
        { count: upcomingEvents }
      ] = await Promise.all([
        // Total members
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('is_active', true),

        // New members this month
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfMonth.toISOString()),

        // New members last month
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfLastMonth.toISOString())
          .lte('created_at', endOfLastMonth.toISOString()),

        // Total attendance
        supabase
          .from('attendance')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'PRESENT'),

        // Attendance data for average calculation
        supabase
          .from('attendance')
          .select('service_date, status')
          .eq('status', 'PRESENT')
          .gte('service_date', startOfMonth.toISOString()),

        // Giving data
        supabase
          .from('giving')
          .select('amount, transaction_date')
          .gte('transaction_date', startOfMonth.toISOString()),

        // Total events
        supabase
          .from('events')
          .select('*', { count: 'exact', head: true }),

        // Upcoming events
        supabase
          .from('events')
          .select('*', { count: 'exact', head: true })
          .gte('event_date', now.toISOString())
      ])

      // Calculate attendance analytics
      const attendanceByDate = attendanceData?.reduce((acc: Record<string, number>, record) => {
        const date = record.service_date
        acc[date] = (acc[date] || 0) + 1
        return acc
      }, {}) || {}

      const averageAttendance = Object.keys(attendanceByDate).length > 0 
        ? Math.round(Object.values(attendanceByDate).reduce((sum, count) => sum + count, 0) / Object.keys(attendanceByDate).length)
        : 0

      // Calculate giving analytics
      const totalGiving = givingData?.reduce((sum, record) => sum + Number(record.amount), 0) || 0
      const averageGiving = givingData?.length ? totalGiving / givingData.length : 0

      // Calculate growth rates
      const memberGrowth = newMembersLastMonth > 0 
        ? Math.round(((newMembersThisMonth - newMembersLastMonth) / newMembersLastMonth) * 100 * 10) / 10
        : 0

      const analyticsData: AnalyticsData = {
        attendance: {
          total: totalAttendance || 0,
          average: averageAttendance,
          growth: 0, // Would need historical data to calculate
          trend: 'stable'
        },
        giving: {
          total: totalGiving,
          average: Math.round(averageGiving * 100) / 100,
          growth: 0, // Would need historical data to calculate
          trend: 'stable'
        },
        members: {
          total: totalMembers || 0,
          new: newMembersThisMonth || 0,
          growth: memberGrowth,
          trend: memberGrowth > 0 ? 'up' : memberGrowth < 0 ? 'down' : 'stable'
        },
        events: {
          total: totalEvents || 0,
          upcoming: upcomingEvents || 0,
          completed: (totalEvents || 0) - (upcomingEvents || 0),
          trend: 'stable'
        }
      }

      setAnalytics(analyticsData)
    } catch (err) {
      console.error('Error fetching analytics:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics')
    } finally {
      setLoading(false)
    }
  }

  const generateReport = async (type: string, period: string) => {
    try {
      // In a real implementation, this would generate actual reports
      // For now, we'll simulate report generation
      const report: ReportData = {
        id: Date.now().toString(),
        title: `${(type || '').charAt(0).toUpperCase() + (type || '').slice(1)} Report - ${(period || '').charAt(0).toUpperCase() + (period || '').slice(1)}`,
        type: type as any,
        period: period as any,
        generatedAt: new Date().toISOString().split('T')[0],
        status: 'ready',
        size: `${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 9) + 1} MB`
      }

      setReports(prev => [report, ...prev])
      return { success: true, reportId: report.id }
    } catch (err) {
      console.error('Error generating report:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to generate report' }
    }
  }

  const downloadReport = async (reportId: string) => {
    try {
      // In a real implementation, this would download the actual report file
      console.log(`Downloading report ${reportId}`)
      return { success: true }
    } catch (err) {
      console.error('Error downloading report:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to download report' }
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  return {
    reports,
    analytics,
    loading,
    error,
    fetchAnalytics,
    generateReport,
    downloadReport
  }
}



