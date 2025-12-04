"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface MemberProfile {
  id: string
  memberNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zipCode: string
  dateOfBirth: string
  gender: string
  maritalStatus: string
  joinDate: string
  baptismDate?: string
  occupation: string
  emergencyContact: {
    name: string
    relationship: string
    phone: string
    email: string
  }
  departments: string[]
  skills: string[]
  notes: string
}

export interface AttendanceRecord {
  id: string
  date: string
  serviceType: string
  status: 'present' | 'absent' | 'late' | 'excused'
  checkInTime?: string
  checkOutTime?: string
}

export interface GivingRecord {
  id: string
  date: string
  amount: number
  category: string
  paymentMethod: string
  status: 'completed' | 'pending' | 'failed'
}

export interface EventRegistration {
  id: string
  eventName: string
  date: string
  time: string
  location: string
  status: 'registered' | 'attended' | 'cancelled'
  registrationDate: string
}

export interface PrayerRequest {
  id: string
  title: string
  description: string
  category: string
  priority: 'low' | 'medium' | 'high'
  status: 'active' | 'answered' | 'closed'
  submittedDate: string
  isAnonymous: boolean
}

export function useMemberPortal(targetProfileId?: string) {
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [givingRecords, setGivingRecords] = useState<GivingRecord[]>([])
  const [eventRegistrations, setEventRegistrations] = useState<EventRegistration[]>([])
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMemberData = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data: { user } } = await supabase.auth.getUser()
      const hasExplicitProfile = Boolean(targetProfileId)
      const isDemoMode = !user && !hasExplicitProfile
      const profileIdToUse = targetProfileId || user?.id

      // Fetch member profile (flat select, no nested relations)
      const baseProfile = supabase
        .from('profiles')
        .select(`
          id,
          first_name,
          last_name,
          phone,
          date_of_birth,
          created_at
        `)
      const { data: profileRow, error: profileError } = isDemoMode
        ? await baseProfile.order('created_at', { ascending: false }).limit(1).maybeSingle()
        : await baseProfile.eq('id', profileIdToUse as string).maybeSingle()
      let profileData = profileRow

      // Fallback: if a specific id was supplied but no profile found,
      // treat it as members.id and resolve profile_id -> refetch profile
      if (!isDemoMode && !profileData && targetProfileId) {
        try {
          const { data: memberIdLookup } = await supabase
            .from('members')
            .select('profile_id')
            .eq('id', targetProfileId)
            .maybeSingle()
          if (memberIdLookup?.profile_id) {
            const { data: fromMemberProfile } = await baseProfile
              .eq('id', memberIdLookup.profile_id)
              .maybeSingle()
            profileData = fromMemberProfile || null
          }
        } catch (_) {
          // ignore and keep profileData as null
        }
      }

      // If no profile exists for this auth user, create one on the fly (Option B support)
      if (!isDemoMode && !profileData && user && !targetProfileId) {
        // Attempt to create a minimal profile using auth.user id
        const firstName = (user.user_metadata?.first_name as string) || (user.email?.split('@')[0] as string) || 'User'
        const lastName = (user.user_metadata?.last_name as string) || ''

        const { error: createProfileError } = await supabase
          .from('profiles')
          .upsert(
            {
              id: user.id,
              first_name: firstName,
              last_name: lastName,
              email: user.email,
              is_active: true
            },
            { onConflict: 'id', ignoreDuplicates: true }
          )

        if (createProfileError && createProfileError.code !== '23505') throw createProfileError

        // Create a basic member record linked to this profile
        await supabase
          .from('members')
          .insert({
            profile_id: user.id,
            membership_date: new Date().toISOString().split('T')[0],
            marital_status: 'SINGLE'
          })

        // Re-fetch profile
        const { data: refetched, error: refetchError } = await baseProfile.eq('id', user.id).maybeSingle()
        if (refetchError) throw refetchError
        profileData = refetched || null
      }

      if (!profileData) {
        setMemberProfile(null)
        setLoading(false)
        return
      }

      // Fetch member extras separately (avoid nested relation errors)
      let memberExtras: any | null = null
      try {
        const { data: memberRow } = await supabase
          .from('members')
          .select('membership_date, baptism_date, marital_status, emergency_contact, emergency_phone, skills')
          .eq('profile_id', profileData.id)
          .order('membership_date', { ascending: false })
          .limit(1)
          .maybeSingle()
        memberExtras = memberRow || null
      } catch (_) {
        memberExtras = null
      }

      // Fetch attendance records (fallback to empty if user_id column doesn't exist)
      let attendanceData: any[] = []
      try {
        const baseAttendance = supabase
          .from('attendance')
          .select(`
            id,
            service_date,
            service_type,
            status,
            created_at
          `)
          .order('service_date', { ascending: false })
          .limit(10)
        const { data, error } = isDemoMode ? await baseAttendance : await baseAttendance.eq('user_id', profileIdToUse as string)

        if (error) throw error
        attendanceData = data || []
      } catch (e) {
        attendanceData = []
      }

      // Fetch giving records (fallback to empty if user_id column doesn't exist)
      let givingData: any[] = []
      try {
        const baseGiving = supabase
          .from('giving')
          .select(`
            id,
            amount,
            giving_type,
            payment_method,
            transaction_date,
            created_at
          `)
          .order('transaction_date', { ascending: false })
          .limit(10)
        const { data, error } = isDemoMode ? await baseGiving : await baseGiving.eq('user_id', profileIdToUse as string)

        if (error) throw error
        givingData = data || []
      } catch (e) {
        givingData = []
      }

      // Fetch event registrations (this would need an event_registrations table)
      // Fetch events (be tolerant if table doesn't exist yet)
      let eventsData: any[] = []
      try {
        const { data, error } = await supabase
          .from('events')
          .select(`
            id,
            title,
            event_date,
            location,
            created_at
          `)
          .gte('event_date', new Date().toISOString())
          .order('event_date', { ascending: true })
          .limit(5)
        if (error) throw error
        eventsData = data || []
      } catch (_) {
        eventsData = []
      }

      // Format member profile (defensive against null profileData)
      if (!profileData) throw new Error('Profile not found')

      const formattedProfile: MemberProfile = {
        id: profileData.id as string,
        memberNumber: `M${(profileData.id as string).slice(-6).toUpperCase()}`,
        firstName: (profileData.first_name as string) || '',
        lastName: (profileData.last_name as string) || '',
        email: (user?.email as string) || '',
        phone: (profileData.phone as string) || '',
        address: '', // Would need to add to profiles table
        city: '',
        state: '',
        zipCode: '',
        dateOfBirth: (profileData.date_of_birth as string) || '',
        gender: '', // Would need to add to profiles table
        maritalStatus: memberExtras?.marital_status || '',
        joinDate: memberExtras?.membership_date || (profileData.created_at as string).split('T')[0],
        baptismDate: memberExtras?.baptism_date,
        occupation: '', // Would need to add to profiles table
        emergencyContact: {
          name: memberExtras?.emergency_contact || '',
          relationship: '',
          phone: memberExtras?.emergency_phone || '',
          email: ''
        },
        departments: [], // Would need to add to profiles table
        skills: memberExtras?.skills || [],
        notes: ''
      }

      // Format attendance records
      const formattedAttendance: AttendanceRecord[] = attendanceData?.map(record => ({
        id: record.id,
        date: record.service_date,
        serviceType: record.service_type.replace('_', ' ').toLowerCase(),
        status: mapAttendanceStatus(record.status),
        checkInTime: undefined, // Would need additional fields
        checkOutTime: undefined
      })) || []

      // Format giving records
      const formattedGiving: GivingRecord[] = givingData?.map(record => ({
        id: record.id,
        date: record.transaction_date,
        amount: Number(record.amount),
        category: mapGivingType(record.giving_type),
        paymentMethod: mapPaymentMethod(record.payment_method),
        status: 'completed'
      })) || []

      // Format event registrations
      const formattedEvents: EventRegistration[] = eventsData?.map(event => ({
        id: event.id,
        eventName: event.title,
        date: event.event_date.split('T')[0],
        time: event.event_date.split('T')[1].substring(0, 5),
        location: event.location || '',
        status: 'registered',
        registrationDate: event.created_at.split('T')[0]
      })) || []

      // Fetch prayer requests from database (fallback to empty if user_id column doesn't exist)
      let prayerData: any[] = []
      try {
        const basePrayer = supabase
          .from('prayer_requests')
          .select('*')
          .order('created_at', { ascending: false })
        const { data, error } = isDemoMode ? await basePrayer : await basePrayer.eq('user_id', profileIdToUse as string)

        if (error) throw error
        prayerData = data || []
      } catch (e) {
        prayerData = []
      }

      const formattedPrayerRequests: PrayerRequest[] = prayerData?.map(request => ({
        id: request.id,
        title: request.title,
        description: request.description,
        category: request.category,
        priority: request.priority.toLowerCase() as 'low' | 'medium' | 'high',
        status: request.status.toLowerCase() as 'active' | 'answered' | 'closed',
        submittedDate: request.created_at.split('T')[0],
        isAnonymous: request.is_anonymous
      })) || []

      setMemberProfile(formattedProfile)
      setAttendanceRecords(formattedAttendance)
      setGivingRecords(formattedGiving)
      setEventRegistrations(formattedEvents)
      setPrayerRequests(formattedPrayerRequests)
    } catch (err) {
      try {
        console.error('Error fetching member data:', err)
      } catch (_) {
        // noop
      }
      setError(
        err instanceof Error
          ? err.message
          : typeof err === 'string'
            ? err
            : (() => {
                try { return JSON.stringify(err) } catch { return 'Failed to fetch member data' }
              })()
      )
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates: Partial<MemberProfile>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: updates.firstName,
          last_name: updates.lastName,
          phone: updates.phone,
          date_of_birth: updates.dateOfBirth
        })
        .eq('id', user.id)

      if (error) throw error

      setMemberProfile(prev => prev ? { ...prev, ...updates } : null)
      return { success: true }
    } catch (err) {
      console.error('Error updating profile:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update profile' }
    }
  }

  const submitPrayerRequest = async (request: Omit<PrayerRequest, 'id' | 'submittedDate'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('prayer_requests')
        .insert({
          user_id: user.id,
          title: request.title,
          description: request.description,
          category: request.category,
          priority: request.priority.toUpperCase(),
          status: request.status.toUpperCase(),
          is_anonymous: request.isAnonymous
        })
        .select()
        .single()

      if (error) throw error

      const newRequest: PrayerRequest = {
        id: data.id,
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority.toLowerCase() as 'low' | 'medium' | 'high',
        status: data.status.toLowerCase() as 'active' | 'answered' | 'closed',
        submittedDate: data.created_at.split('T')[0],
        isAnonymous: data.is_anonymous
      }

      setPrayerRequests(prev => [newRequest, ...prev])
      return { success: true }
    } catch (err) {
      console.error('Error submitting prayer request:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to submit prayer request' }
    }
  }

  useEffect(() => {
    // Fetch regardless; the function handles demo vs. auth cases internally
    fetchMemberData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    memberProfile,
    attendanceRecords,
    givingRecords,
    eventRegistrations,
    prayerRequests,
    loading,
    error,
    updateProfile,
    submitPrayerRequest,
    refetch: fetchMemberData
  }
}

// Helper functions
function mapAttendanceStatus(dbStatus: string): 'present' | 'absent' | 'late' | 'excused' {
  const statusMap: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {
    'PRESENT': 'present',
    'ABSENT': 'absent',
    'LATE': 'late',
    'EXCUSED': 'excused'
  }
  return statusMap[dbStatus] || 'absent'
}

function mapGivingType(dbType: string): string {
  const typeMap: Record<string, string> = {
    'TITHE': 'Tithe',
    'OFFERING': 'Offering',
    'SPECIAL_OFFERING': 'Special Offering',
    'DONATION': 'Donation'
  }
  return typeMap[dbType] || 'Donation'
}

function mapPaymentMethod(dbMethod: string): string {
  const methodMap: Record<string, string> = {
    'CASH': 'Cash',
    'CHECK': 'Check',
    'ONLINE': 'Online',
    'BANK_TRANSFER': 'Bank Transfer'
  }
  return methodMap[dbMethod] || 'Cash'
}
