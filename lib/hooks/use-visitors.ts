"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface Visitor {
  id: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  visitDate: string
  serviceType: 'sunday_morning' | 'sunday_evening' | 'wednesday_prayer' | 'bible_study' | 'special_event' | 'other'
  visitCount: number
  status: 'new' | 'returning' | 'interested' | 'converted' | 'lost'
  source?: 'online' | 'referral' | 'advertising' | 'walk_in' | 'other'
  invitedBy?: string
  interests?: string[]
  notes?: string
  followUpStatus?: 'pending' | 'scheduled' | 'completed' | 'cancelled'
  assignedTo?: string
  nextFollowUpDate?: string
  conversionDate?: string
  memberId?: string
  ageGroup?: 'child' | 'teen' | 'adult' | 'senior'
  maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed'
  childrenCount?: number
  occupation?: string
  howDidYouHear?: string
}

export function useVisitors() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchVisitors = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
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
          zip_code,
          visit_date,
          service_type,
          visit_count,
          status,
          source,
          invited_by,
          interests,
          notes,
          follow_up_status,
          assigned_to,
          next_follow_up_date,
          conversion_date,
          member_id,
          age_group,
          marital_status,
          children_count,
          occupation,
          how_did_you_hear
        `)
        .order('visit_date', { ascending: false })

      if (error) throw error

      const formattedVisitors: Visitor[] = data?.map(visitor => ({
        id: visitor.id,
        firstName: visitor.first_name,
        lastName: visitor.last_name,
        email: visitor.email,
        phone: visitor.phone,
        address: visitor.address,
        city: visitor.city,
        state: visitor.state,
        zipCode: visitor.zip_code,
        visitDate: visitor.visit_date,
        serviceType: mapServiceType(visitor.service_type),
        visitCount: visitor.visit_count,
        status: mapStatus(visitor.status),
        source: visitor.source ? mapSource(visitor.source) : undefined,
        invitedBy: visitor.invited_by,
        interests: visitor.interests,
        notes: visitor.notes,
        followUpStatus: visitor.follow_up_status ? mapFollowUpStatus(visitor.follow_up_status) : undefined,
        assignedTo: visitor.assigned_to || undefined,
        nextFollowUpDate: visitor.next_follow_up_date,
        conversionDate: visitor.conversion_date,
        memberId: visitor.member_id,
        ageGroup: visitor.age_group ? mapAgeGroup(visitor.age_group) : undefined,
        maritalStatus: visitor.marital_status ? mapMaritalStatus(visitor.marital_status) : undefined,
        childrenCount: visitor.children_count,
        occupation: visitor.occupation,
        howDidYouHear: visitor.how_did_you_hear
      })) || []

      setVisitors(formattedVisitors)
    } catch (err) {
      console.error('Error fetching visitors:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch visitors')
    } finally {
      setLoading(false)
    }
  }

  const addVisitor = async (visitorData: Omit<Visitor, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('visitors')
        .insert({
          first_name: visitorData.firstName,
          last_name: visitorData.lastName,
          email: visitorData.email,
          phone: visitorData.phone,
          address: visitorData.address,
          city: visitorData.city,
          state: visitorData.state,
          zip_code: visitorData.zipCode,
          visit_date: visitorData.visitDate,
          service_type: mapServiceTypeToDb(visitorData.serviceType),
          visit_count: visitorData.visitCount,
          status: mapStatusToDb(visitorData.status),
          source: visitorData.source ? mapSourceToDb(visitorData.source) : null,
          invited_by: visitorData.invitedBy,
          interests: visitorData.interests,
          notes: visitorData.notes,
          follow_up_status: visitorData.followUpStatus ? mapFollowUpStatusToDb(visitorData.followUpStatus) : null,
          assigned_to: visitorData.assignedTo,
          next_follow_up_date: visitorData.nextFollowUpDate,
          conversion_date: visitorData.conversionDate,
          member_id: visitorData.memberId,
          age_group: visitorData.ageGroup ? mapAgeGroupToDb(visitorData.ageGroup) : null,
          marital_status: visitorData.maritalStatus ? mapMaritalStatusToDb(visitorData.maritalStatus) : null,
          children_count: visitorData.childrenCount,
          occupation: visitorData.occupation,
          how_did_you_hear: visitorData.howDidYouHear
        })
        .select()
        .single()

      if (error) throw error

      const newVisitor: Visitor = {
        ...visitorData,
        id: data.id
      }
      
      setVisitors(prev => [newVisitor, ...prev])
      return { success: true }
    } catch (err) {
      console.error('Error adding visitor:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to add visitor' }
    }
  }

  const updateVisitor = async (id: string, updates: Partial<Visitor>) => {
    try {
      const updateData: any = {}
      if (updates.firstName) updateData.first_name = updates.firstName
      if (updates.lastName) updateData.last_name = updates.lastName
      if (updates.email !== undefined) updateData.email = updates.email
      if (updates.phone !== undefined) updateData.phone = updates.phone
      if (updates.address !== undefined) updateData.address = updates.address
      if (updates.city !== undefined) updateData.city = updates.city
      if (updates.state !== undefined) updateData.state = updates.state
      if (updates.zipCode !== undefined) updateData.zip_code = updates.zipCode
      if (updates.visitDate) updateData.visit_date = updates.visitDate
      if (updates.serviceType) updateData.service_type = mapServiceTypeToDb(updates.serviceType)
      if (updates.visitCount !== undefined) updateData.visit_count = updates.visitCount
      if (updates.status) updateData.status = mapStatusToDb(updates.status)
      if (updates.source !== undefined) updateData.source = updates.source ? mapSourceToDb(updates.source) : null
      if (updates.invitedBy !== undefined) updateData.invited_by = updates.invitedBy
      if (updates.interests !== undefined) updateData.interests = updates.interests
      if (updates.notes !== undefined) updateData.notes = updates.notes
      if (updates.followUpStatus !== undefined) updateData.follow_up_status = updates.followUpStatus ? mapFollowUpStatusToDb(updates.followUpStatus) : null
      if (updates.assignedTo !== undefined) updateData.assigned_to = updates.assignedTo
      if (updates.nextFollowUpDate !== undefined) updateData.next_follow_up_date = updates.nextFollowUpDate
      if (updates.conversionDate !== undefined) updateData.conversion_date = updates.conversionDate
      if (updates.memberId !== undefined) updateData.member_id = updates.memberId
      if (updates.ageGroup !== undefined) updateData.age_group = updates.ageGroup ? mapAgeGroupToDb(updates.ageGroup) : null
      if (updates.maritalStatus !== undefined) updateData.marital_status = updates.maritalStatus ? mapMaritalStatusToDb(updates.maritalStatus) : null
      if (updates.childrenCount !== undefined) updateData.children_count = updates.childrenCount
      if (updates.occupation !== undefined) updateData.occupation = updates.occupation
      if (updates.howDidYouHear !== undefined) updateData.how_did_you_hear = updates.howDidYouHear

      const { error } = await supabase
        .from('visitors')
        .update(updateData)
        .eq('id', id)

      if (error) throw error

      setVisitors(prev => prev.map(visitor => 
        visitor.id === id ? { ...visitor, ...updates } : visitor
      ))
      return { success: true }
    } catch (err) {
      console.error('Error updating visitor:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update visitor' }
    }
  }

  const deleteVisitor = async (id: string) => {
    try {
      const { error } = await supabase
        .from('visitors')
        .delete()
        .eq('id', id)

      if (error) throw error

      setVisitors(prev => prev.filter(visitor => visitor.id !== id))
      return { success: true }
    } catch (err) {
      console.error('Error deleting visitor:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete visitor' }
    }
  }

  useEffect(() => {
    fetchVisitors()
  }, [])

  return {
    visitors,
    loading,
    error,
    fetchVisitors,
    addVisitor,
    updateVisitor,
    deleteVisitor
  }
}

// Mapping functions
function mapServiceType(dbType: string): 'sunday_morning' | 'sunday_evening' | 'wednesday_prayer' | 'bible_study' | 'special_event' | 'other' {
  const typeMap: Record<string, 'sunday_morning' | 'sunday_evening' | 'wednesday_prayer' | 'bible_study' | 'special_event' | 'other'> = {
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
    'sunday_morning': 'SUNDAY_MORNING',
    'sunday_evening': 'SUNDAY_EVENING',
    'wednesday_prayer': 'WEDNESDAY_PRAYER',
    'bible_study': 'BIBLE_STUDY',
    'special_event': 'SPECIAL_EVENT',
    'other': 'OTHER'
  }
  return typeMap[type] || 'OTHER'
}

function mapStatus(dbStatus: string): 'new' | 'returning' | 'interested' | 'converted' | 'lost' {
  const statusMap: Record<string, 'new' | 'returning' | 'interested' | 'converted' | 'lost'> = {
    'NEW': 'new',
    'RETURNING': 'returning',
    'INTERESTED': 'interested',
    'CONVERTED': 'converted',
    'LOST': 'lost'
  }
  return statusMap[dbStatus] || 'new'
}

function mapStatusToDb(status: string): string {
  const statusMap: Record<string, string> = {
    'new': 'NEW',
    'returning': 'RETURNING',
    'interested': 'INTERESTED',
    'converted': 'CONVERTED',
    'lost': 'LOST'
  }
  return statusMap[status] || 'NEW'
}

function mapSource(dbSource: string): 'online' | 'referral' | 'advertising' | 'walk_in' | 'other' {
  const sourceMap: Record<string, 'online' | 'referral' | 'advertising' | 'walk_in' | 'other'> = {
    'ONLINE': 'online',
    'REFERRAL': 'referral',
    'ADVERTISING': 'advertising',
    'WALK_IN': 'walk_in',
    'OTHER': 'other'
  }
  return sourceMap[dbSource] || 'other'
}

function mapSourceToDb(source: string): string {
  const sourceMap: Record<string, string> = {
    'online': 'ONLINE',
    'referral': 'REFERRAL',
    'advertising': 'ADVERTISING',
    'walk_in': 'WALK_IN',
    'other': 'OTHER'
  }
  return sourceMap[source] || 'OTHER'
}

function mapFollowUpStatus(dbStatus: string): 'pending' | 'scheduled' | 'completed' | 'cancelled' {
  const statusMap: Record<string, 'pending' | 'scheduled' | 'completed' | 'cancelled'> = {
    'PENDING': 'pending',
    'SCHEDULED': 'scheduled',
    'COMPLETED': 'completed',
    'CANCELLED': 'cancelled'
  }
  return statusMap[dbStatus] || 'pending'
}

function mapFollowUpStatusToDb(status: string): string {
  const statusMap: Record<string, string> = {
    'pending': 'PENDING',
    'scheduled': 'SCHEDULED',
    'completed': 'COMPLETED',
    'cancelled': 'CANCELLED'
  }
  return statusMap[status] || 'PENDING'
}

function mapAgeGroup(dbGroup: string): 'child' | 'teen' | 'adult' | 'senior' {
  const groupMap: Record<string, 'child' | 'teen' | 'adult' | 'senior'> = {
    'CHILD': 'child',
    'TEEN': 'teen',
    'ADULT': 'adult',
    'SENIOR': 'senior'
  }
  return groupMap[dbGroup] || 'adult'
}

function mapAgeGroupToDb(group: string): string {
  const groupMap: Record<string, string> = {
    'child': 'CHILD',
    'teen': 'TEEN',
    'adult': 'ADULT',
    'senior': 'SENIOR'
  }
  return groupMap[group] || 'ADULT'
}

function mapMaritalStatus(dbStatus: string): 'single' | 'married' | 'divorced' | 'widowed' {
  const statusMap: Record<string, 'single' | 'married' | 'divorced' | 'widowed'> = {
    'SINGLE': 'single',
    'MARRIED': 'married',
    'DIVORCED': 'divorced',
    'WIDOWED': 'widowed'
  }
  return statusMap[dbStatus] || 'single'
}

function mapMaritalStatusToDb(status: string): string {
  const statusMap: Record<string, string> = {
    'single': 'SINGLE',
    'married': 'MARRIED',
    'divorced': 'DIVORCED',
    'widowed': 'WIDOWED'
  }
  return statusMap[status] || 'SINGLE'
}
