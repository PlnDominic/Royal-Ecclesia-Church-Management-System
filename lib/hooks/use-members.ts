"use client"

import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase'

export interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  joinDate: string
  status: 'active' | 'inactive' | 'visitor'
  department: string
  address: string
  role: string
  memberNumber?: string
  profilePhotoUrl?: string
  lastLoginAt?: string
  maritalStatus?: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED'
  dateOfBirth?: string
  emergencyContact?: string
  emergencyPhone?: string
}

const MEMBERS_CACHE_TTL = 120_000

let membersCache: Member[] | null = null
let membersCacheTimestamp = 0
let membersCacheError: string | null = null
let membersCachePromise: Promise<Member[]> | null = null

type FetchMembersOptions = {
  force?: boolean
}

export function useMembers() {
  const [members, setMembers] = useState<Member[]>(membersCache ?? [])
  const [loading, setLoading] = useState(!membersCache)
  const [error, setError] = useState<string | null>(membersCacheError)
  const mountedRef = useRef(true)

  const fetchMembers = useCallback(async ({ force }: FetchMembersOptions = {}) => {
    const shouldForce = force ?? false
    const cacheValid = !shouldForce && membersCache && Date.now() - membersCacheTimestamp < MEMBERS_CACHE_TTL

    if (cacheValid) {
      setMembers(membersCache)
      setError(membersCacheError)
      setLoading(false)
      return membersCache
    }

    if (!shouldForce && membersCachePromise) {
      try {
        const cached = await membersCachePromise
        if (mountedRef.current) {
          setMembers(cached)
          setError(null)
          setLoading(false)
        }
        return cached
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch members'
        if (mountedRef.current) {
          setError(message)
          setLoading(false)
        }
        throw err
      }
    }

    setLoading(true)
    setError(null)

    const promise = (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id,
          first_name,
          last_name,
          email,
          role,
          phone,
          address,
          profile_photo_url,
          is_active,
          last_login_at,
          date_of_birth,
          created_at,
          members (
            id,
            membership_date,
            marital_status,
            emergency_contact,
            emergency_phone
          )
        `)
        .order('created_at', { ascending: false })

      if (error) {
        throw error
      }

      const formattedMembers: Member[] = (data ?? []).map((profile: any) => ({
        id: profile.id,
        firstName: profile.first_name || '',
        lastName: profile.last_name || '',
        email: profile.email || '',
        memberNumber: generateMemberNumber(profile.members?.[0]?.id || profile.id),
        profilePhotoUrl: profile.profile_photo_url || undefined,
        phone: profile.phone || '',
        joinDate: profile.members?.[0]?.membership_date || profile.created_at?.split?.('T')?.[0] || '',
        status: profile.is_active ? 'active' : 'inactive',
        department: getDepartmentFromRole(profile.role),
        address: profile.address || '',
        role: profile.role,
        lastLoginAt: profile.last_login_at || undefined,
        maritalStatus: profile.members?.[0]?.marital_status,
        dateOfBirth: profile.date_of_birth || undefined,
        emergencyContact: profile.members?.[0]?.emergency_contact,
        emergencyPhone: profile.members?.[0]?.emergency_phone,
      }))

      membersCache = formattedMembers
      membersCacheTimestamp = Date.now()
      membersCacheError = null
      return formattedMembers
    })()
      .catch((err) => {
        membersCache = null
        membersCacheTimestamp = Date.now()
        membersCacheError = err instanceof Error ? err.message : 'Failed to fetch members'
        throw err
      })
      .finally(() => {
        membersCachePromise = null
      })

    membersCachePromise = promise

    try {
      const result = await promise
      if (mountedRef.current) {
        setMembers(result)
        setError(null)
      }
      return result
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch members'
      if (mountedRef.current) {
        setMembers([])
        setError(message)
      }
      throw err
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [])

  const addMember = async (memberData: Omit<Member, 'id'>) => {
    try {
      // First create a profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert({
          first_name: memberData.firstName,
          last_name: memberData.lastName,
          email: memberData.email,
          phone: memberData.phone,
          role: memberData.role || 'MEMBER',
          is_active: memberData.status === 'active',
          address: memberData.address,
          date_of_birth: memberData.dateOfBirth || null
        })
        .select()
        .single()

      if (profileError) throw profileError

      // Then create a member record
      const { data: memberRecord, error: memberError } = await supabase
        .from('members')
        .insert({
          profile_id: profileData.id,
          membership_date: memberData.joinDate,
          marital_status: (memberData.maritalStatus || 'SINGLE'),
          department: memberData.department,
          emergency_contact: memberData.emergencyContact || null,
          emergency_phone: memberData.emergencyPhone || null
        })
        .select()
        .single()

      if (memberError) throw memberError

      // Refresh the members list
      membersCache = null
      await fetchMembers({ force: true })
      
      return { success: true }
    } catch (err) {
      console.error('Error adding member:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to add member' }
    }
  }

  const updateMember = async (id: string, updates: Partial<Member>) => {
    try {
      // Update the profile
      const profileUpdates: any = {}
      if (updates.firstName !== undefined) profileUpdates.first_name = updates.firstName
      if (updates.lastName !== undefined) profileUpdates.last_name = updates.lastName
      if (updates.email !== undefined) profileUpdates.email = updates.email
      if (updates.phone !== undefined) profileUpdates.phone = updates.phone
      if (updates.status !== undefined) profileUpdates.is_active = updates.status === 'active'
      if (updates.address !== undefined) profileUpdates.address = updates.address
      if (updates.role !== undefined) profileUpdates.role = updates.role
      if (updates.dateOfBirth !== undefined) profileUpdates.date_of_birth = updates.dateOfBirth || null

      if (Object.keys(profileUpdates).length > 0) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update(profileUpdates)
          .eq('id', id)

        if (profileError) throw profileError
      }

      // Update the member record
      const memberUpdates: any = {}
      if (updates.joinDate !== undefined) memberUpdates.membership_date = updates.joinDate
      if (updates.department !== undefined) memberUpdates.department = updates.department
      if (updates.maritalStatus !== undefined) memberUpdates.marital_status = updates.maritalStatus
      if (updates.emergencyContact !== undefined) memberUpdates.emergency_contact = updates.emergencyContact || null
      if (updates.emergencyPhone !== undefined) memberUpdates.emergency_phone = updates.emergencyPhone || null

      if (Object.keys(memberUpdates).length > 0) {
        const { error: memberError } = await supabase
          .from('members')
          .update(memberUpdates)
          .eq('profile_id', id)

        if (memberError) throw memberError
      }

      // Refresh the members list
      membersCache = null
      await fetchMembers({ force: true })
      
      return { success: true }
    } catch (err) {
      console.error('Error updating member:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update member' }
    }
  }

  const deleteMember = async (id: string) => {
    try {
      // Delete the profile (this will cascade delete the member due to foreign key)
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Refresh the members list
      membersCache = null
      await fetchMembers({ force: true })
      
      return { success: true }
    } catch (err) {
      console.error('Error deleting member:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete member' }
    }
  }

  useEffect(() => {
    mountedRef.current = true
    fetchMembers()

    return () => {
      mountedRef.current = false
    }
  }, [fetchMembers])

  return {
    members,
    loading,
    error,
    fetchMembers,
    addMember,
    updateMember,
    deleteMember
  }
}

function getDepartmentFromRole(role: string): string {
  const roleMap: Record<string, string> = {
    'ADMIN': 'Administration',
    'PASTOR': 'Pastoral',
    'LEADER': 'Leadership',
    'MEMBER': 'General'
  }
  return roleMap[role] || 'General'
}

function generateMemberNumber(id: string): string {
  // Generate a member number from the UUID
  // Take the first 8 characters and convert to uppercase
  const shortId = id.replace(/-/g, '').substring(0, 8).toUpperCase()
  return `KRE${shortId}`
}



