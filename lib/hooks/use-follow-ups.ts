"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface FollowUp {
  id: string
  memberId: string
  type: 'visit' | 'call' | 'email' | 'text' | 'prayer' | 'other'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  assignedTo: string
  dueDate: string
  completedDate?: string
  description: string
  notes?: string
  communicationChannel?: 'phone' | 'email' | 'text' | 'visit' | 'other'
  branchId: string
  relatedEventId?: string
  createdAt: string
  updatedAt: string
}

export interface CreateFollowUpData {
  memberId: string
  type: 'visit' | 'call' | 'email' | 'text' | 'prayer' | 'other'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  assignedTo: string
  dueDate: string
  description: string
  notes?: string
  communicationChannel?: 'phone' | 'email' | 'text' | 'visit' | 'other'
  relatedEventId?: string
}

export interface UpdateFollowUpData {
  type?: 'visit' | 'call' | 'email' | 'text' | 'prayer' | 'other'
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  assignedTo?: string
  dueDate?: string
  completedDate?: string
  description?: string
  notes?: string
  communicationChannel?: 'phone' | 'email' | 'text' | 'visit' | 'other'
  relatedEventId?: string
}

export function useFollowUps() {
  const [followUps, setFollowUps] = useState<FollowUp[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Using the supabase instance from lib/supabase.ts

  const fetchFollowUps = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('follow_ups')
        .select(`
          id,
          member_id,
          type,
          priority,
          status,
          assigned_to,
          due_date,
          completed_date,
          description,
          notes,
          communication_channel,
          branch_id,
          related_event_id,
          created_at,
          updated_at
        `)
        .order('due_date', { ascending: true })

      if (error) {
        throw error
      }

      const formattedFollowUps: FollowUp[] = (data || []).map(followUp => ({
        id: followUp.id,
        memberId: followUp.member_id,
        type: followUp.type,
        priority: followUp.priority,
        status: followUp.status,
        assignedTo: followUp.assigned_to,
        dueDate: followUp.due_date,
        completedDate: followUp.completed_date,
        description: followUp.description,
        notes: followUp.notes,
        communicationChannel: followUp.communication_channel,
        branchId: followUp.branch_id,
        relatedEventId: followUp.related_event_id,
        createdAt: followUp.created_at,
        updatedAt: followUp.updated_at
      }))

      setFollowUps(formattedFollowUps)
    } catch (err) {
      console.error('Error fetching follow-ups:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch follow-ups')
    } finally {
      setLoading(false)
    }
  }

  const addFollowUp = async (followUpData: CreateFollowUpData) => {
    try {
      setError(null)

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      // Get user's branch_id
      const { data: profile } = await supabase
        .from('profiles')
        .select('branch_id')
        .eq('id', user.id)
        .single()

      if (!profile) {
        throw new Error('User profile not found')
      }

      const { data, error } = await supabase
        .from('follow_ups')
        .insert({
          member_id: followUpData.memberId,
          type: followUpData.type,
          priority: followUpData.priority,
          status: followUpData.status || 'pending',
          assigned_to: followUpData.assignedTo,
          due_date: followUpData.dueDate,
          description: followUpData.description,
          notes: followUpData.notes,
          communication_channel: followUpData.communicationChannel,
          branch_id: profile.branch_id,
          related_event_id: followUpData.relatedEventId,
          created_by: user.id
        })
        .select()
        .single()

      if (error) {
        throw error
      }

      // Refresh the list
      await fetchFollowUps()
      return data
    } catch (err) {
      console.error('Error adding follow-up:', err)
      setError(err instanceof Error ? err.message : 'Failed to add follow-up')
      throw err
    }
  }

  const updateFollowUp = async (id: string, updateData: UpdateFollowUpData) => {
    try {
      setError(null)

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const updateFields: any = { ...updateData }
      
      // If status is being updated to completed, set completed_date
      if (updateData.status === 'completed' && !updateData.completedDate) {
        updateFields.completed_date = new Date().toISOString().split('T')[0]
      }

      const { data, error } = await supabase
        .from('follow_ups')
        .update({
          ...updateFields,
          updated_by: user.id
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        throw error
      }

      // Refresh the list
      await fetchFollowUps()
      return data
    } catch (err) {
      console.error('Error updating follow-up:', err)
      setError(err instanceof Error ? err.message : 'Failed to update follow-up')
      throw err
    }
  }

  const deleteFollowUp = async (id: string) => {
    try {
      setError(null)

      const { error } = await supabase
        .from('follow_ups')
        .delete()
        .eq('id', id)

      if (error) {
        throw error
      }

      // Refresh the list
      await fetchFollowUps()
    } catch (err) {
      console.error('Error deleting follow-up:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete follow-up')
      throw err
    }
  }

  useEffect(() => {
    fetchFollowUps()
  }, [])

  return {
    followUps,
    loading,
    error,
    addFollowUp,
    updateFollowUp,
    deleteFollowUp,
    refetch: fetchFollowUps
  }
}
