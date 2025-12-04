"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface AttendanceRecord {
  id: string
  userId: string
  serviceDate: string
  serviceType: 'sunday_service' | 'wednesday_prayer' | 'bible_study' | 'other'
  status: 'present' | 'absent' | 'late' | 'excused'
  notes?: string
  recordedBy?: string
  memberName?: string
  memberId?: string
  visitorId?: string
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  checkInTime?: string
  checkOutTime?: string
}

export interface AttendanceStats {
  totalAttendance: number
  thisWeekAttendance: number
  averageAttendance: number
  attendanceRate: number
  topServiceType: string
  recentAttendance: AttendanceRecord[]
}

export function useAttendance() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAttendance = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('attendance')
        .select(`
          id,
          user_id,
          visitor_id,
          service_date,
          service_type,
          status,
          created_at
        `)
        .order('service_date', { ascending: false })

      if (error) throw error

      // Fetch member and visitor details for each attendance record
      const formattedAttendance: AttendanceRecord[] = await Promise.all(
        (data || []).map(async (record) => {
          let memberDetails: any = null
          let profileDetails: any = null
          let visitorDetails = null

          // Fetch member details if user_id exists
          if (record.user_id) {
            const { data: memberData } = await supabase
              .from('members')
              .select(`
                id,
                profile_id,
                profiles!inner(
                  first_name,
                  last_name,
                  email,
                  phone
                )
              `)
              .eq('profile_id', record.user_id)
              .maybeSingle()

            if (memberData) {
              memberDetails = memberData
              profileDetails = memberData.profiles
            } else {
              const { data: profileData } = await supabase
                .from('profiles')
                .select(`
                  first_name,
                  last_name,
                  email,
                  phone
                `)
                .eq('id', record.user_id)
                .maybeSingle()
              profileDetails = profileData || null
            }
          }

          // Fetch visitor details if visitor_id exists
          if (record.visitor_id) {
            const { data: visitorData } = await supabase
              .from('visitors')
              .select(`
                id,
                first_name,
                last_name,
                email,
                phone,
                address,
                city,
                state,
                zip_code
              `)
              .eq('id', record.visitor_id)
              .single()
            visitorDetails = visitorData
          }

          const details = profileDetails || visitorDetails
          const name = details ? `${details.first_name || ''} ${details.last_name || ''}`.trim() : 'Unknown'

          return {
            id: record.id,
            userId: record.user_id || record.visitor_id || '',
            serviceDate: record.service_date,
            serviceType: mapServiceType(record.service_type),
            status: mapStatus(record.status),
            notes: undefined,
            recordedBy: undefined,
            memberName: name,
            memberId: memberDetails?.id || record.user_id,
            visitorId: record.visitor_id,
            firstName: details?.first_name,
            lastName: details?.last_name,
            email: details?.email,
            phone: details?.phone,
            address: visitorDetails?.address,
            city: visitorDetails?.city,
            state: visitorDetails?.state,
            zipCode: visitorDetails?.zip_code,
            checkInTime: undefined,
            checkOutTime: undefined
          }
        })
      )

      setAttendance(formattedAttendance)
    } catch (err) {
      console.error('Error fetching attendance:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch attendance')
    } finally {
      setLoading(false)
    }
  }

  const addAttendance = async (attendanceData: Omit<AttendanceRecord, 'id' | 'memberName'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('attendance')
        .insert({
          user_id: attendanceData.userId,
          service_date: attendanceData.serviceDate,
          service_type: mapServiceTypeToDb(attendanceData.serviceType),
          status: mapStatusToDb(attendanceData.status),
          // notes and recorded_by not present in current schema
        })
        .select()
        .single()

      if (error) throw error

      const newRecord: AttendanceRecord = {
        ...attendanceData,
        id: data.id,
        recordedBy: undefined
      }
      
      setAttendance(prev => [newRecord, ...prev])
      return { success: true }
    } catch (err) {
      console.error('Error adding attendance:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to add attendance' }
    }
  }

  const updateAttendance = async (id: string, updates: Partial<AttendanceRecord>) => {
    try {
      const updateData: any = {}
      if (updates.serviceDate) updateData.service_date = updates.serviceDate
      if (updates.serviceType) updateData.service_type = mapServiceTypeToDb(updates.serviceType)
      if (updates.status) updateData.status = mapStatusToDb(updates.status)
      if (updates.notes !== undefined) updateData.notes = updates.notes

      const { error } = await supabase
        .from('attendance')
        .update(updateData)
        .eq('id', id)

      if (error) throw error

      setAttendance(prev => prev.map(record => 
        record.id === id ? { ...record, ...updates } : record
      ))
      return { success: true }
    } catch (err) {
      console.error('Error updating attendance:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update attendance' }
    }
  }

  const deleteAttendance = async (id: string) => {
    try {
      const { error } = await supabase
        .from('attendance')
        .delete()
        .eq('id', id)

      if (error) throw error

      setAttendance(prev => prev.filter(record => record.id !== id))
      return { success: true }
    } catch (err) {
      console.error('Error deleting attendance:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete attendance' }
    }
  }

  const getAttendanceStats = (): AttendanceStats => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const thisWeekRecords = attendance.filter(record => 
      new Date(record.serviceDate) >= startOfWeek && record.status === 'present'
    )

    const thisMonthRecords = attendance.filter(record => 
      new Date(record.serviceDate) >= startOfMonth && record.status === 'present'
    )

    const serviceTypeCounts = attendance.reduce((acc, record) => {
      if (record.status === 'present') {
        acc[record.serviceType] = (acc[record.serviceType] || 0) + 1
      }
      return acc
    }, {} as Record<string, number>)

    const topServiceType = Object.keys(serviceTypeCounts).reduce((a, b) => 
      serviceTypeCounts[a] > serviceTypeCounts[b] ? a : b, 'sunday_service'
    )

    const totalPresent = attendance.filter(record => record.status === 'present').length
    const totalRecords = attendance.length
    const attendanceRate = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 0

    return {
      totalAttendance: totalPresent,
      thisWeekAttendance: thisWeekRecords.length,
      averageAttendance: thisMonthRecords.length > 0 ? Math.round(thisMonthRecords.length / 4) : 0, // Approximate weekly average
      attendanceRate,
      topServiceType,
      recentAttendance: attendance.slice(0, 10)
    }
  }

  useEffect(() => {
    fetchAttendance()
  }, [])

  return {
    attendance,
    loading,
    error,
    fetchAttendance,
    addAttendance,
    updateAttendance,
    deleteAttendance,
    getAttendanceStats
  }
}

// Mapping functions
function mapServiceType(dbType: string): 'sunday_service' | 'sunday_morning' | 'sunday_evening' | 'wednesday_prayer' | 'bible_study' | 'special_event' | 'other' {
  const typeMap: Record<string, any> = {
    'SUNDAY_SERVICE': 'sunday_service',
    'SUNDAY_MORNING': 'sunday_morning',
    'SUNDAY_EVENING': 'sunday_evening',
    'WEDNESDAY_PRAYER': 'wednesday_prayer',
    'BIBLE_STUDY': 'bible_study',
    'SPECIAL_EVENT': 'special_event',
    'OTHER': 'other'
  }
  return typeMap[dbType] || 'other'
}

function mapServiceTypeToDb(type: string): string {
  const typeMap: Record<string, string> = {
    'sunday_service': 'SUNDAY_SERVICE',
    'sunday_morning': 'SUNDAY_MORNING',
    'sunday_evening': 'SUNDAY_EVENING',
    'wednesday_prayer': 'WEDNESDAY_PRAYER',
    'bible_study': 'BIBLE_STUDY',
    'special_event': 'SPECIAL_EVENT',
    'other': 'OTHER'
  }
  return typeMap[type] || 'OTHER'
}

function mapStatus(dbStatus: string): 'present' | 'absent' | 'late' | 'excused' {
  const statusMap: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {
    'PRESENT': 'present',
    'ABSENT': 'absent',
    'LATE': 'late',
    'EXCUSED': 'excused'
  }
  return statusMap[dbStatus] || 'absent'
}

function mapStatusToDb(status: string): string {
  const statusMap: Record<string, string> = {
    'present': 'PRESENT',
    'absent': 'ABSENT',
    'late': 'LATE',
    'excused': 'EXCUSED'
  }
  return statusMap[status] || 'ABSENT'
}
