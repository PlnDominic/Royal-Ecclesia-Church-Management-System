import type { NextRequest } from "next/server"
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// GET /api/dashboard/stats - Get dashboard statistics
export async function GET(req: NextRequest) {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get current month and week dates
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())

    // Fetch all stats in parallel
    const [
      { count: totalMembers },
      { count: activeMembers },
      { count: newMembersThisMonth },
      { count: thisWeekAttendance },
      { data: attendanceData },
      { data: givingData },
      { count: upcomingEvents }
    ] = await Promise.all([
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

    const stats = {
      totalMembers: totalMembers || 0,
      activeMembers: activeMembers || 0,
      newMembersThisMonth: newMembersThisMonth || 0,
      thisWeekAttendance: thisWeekAttendance || 0,
      averageAttendance,
      monthlyGiving,
      pendingFollowUps,
      upcomingEvents: upcomingEvents || 0
    }

    return new Response(JSON.stringify({
      success: true,
      data: stats
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to fetch dashboard statistics'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
}
