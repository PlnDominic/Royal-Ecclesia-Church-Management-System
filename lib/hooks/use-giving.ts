"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface Donation {
  id: string
  donorName: string
  amount: number
  type: 'tithe' | 'offering' | 'building' | 'mission' | 'other'
  method: 'cash' | 'check' | 'online' | 'bank_transfer'
  date: string
  status: 'completed' | 'pending' | 'failed'
  notes?: string
  referenceNumber?: string
  userId?: string
}

export function useGiving() {
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDonations = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error} = await supabase
        .from('giving')
        .select(`
          id,
          amount,
          giving_type,
          payment_method,
          transaction_date,
          reference_number,
          notes,
          user_id
        `)
        .order('transaction_date', { ascending: false })

      if (error) throw error

      const formattedDonations: Donation[] = data?.map(donation => ({
        id: donation.id,
        donorName: 'Donor', // Will need to fetch separately if needed
        amount: Number(donation.amount),
        type: mapGivingType(donation.giving_type),
        method: mapPaymentMethod(donation.payment_method),
        date: donation.transaction_date,
        status: 'completed', // All recorded giving is completed
        notes: donation.notes,
        referenceNumber: donation.reference_number,
        userId: donation.user_id
      })) || []

      setDonations(formattedDonations)
    } catch (err) {
      console.error('Error fetching donations:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch donations')
    } finally {
      setLoading(false)
    }
  }

  const addDonation = async (donationData: Omit<Donation, 'id'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      // Default to current user's ID
      let donorId = user.id

      // Try to find the donor by name if a specific donor name is provided
      if (donationData.donorName && donationData.donorName !== 'Donor') {
        const nameParts = donationData.donorName.trim().split(' ')
        const firstName = nameParts[0]
        const lastName = nameParts.slice(1).join(' ')

        if (firstName && lastName) {
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('id')
            .ilike('first_name', firstName)
            .ilike('last_name', lastName)
            .maybeSingle()

          // Only use the found profile if it exists and has a valid ID
          if (!profileError && profileData?.id) {
            donorId = profileData.id
          }
        }
      }

      const { data, error } = await supabase
        .from('giving')
        .insert({
          user_id: donorId,
          amount: donationData.amount,
          giving_type: mapGivingTypeToDb(donationData.type),
          payment_method: mapPaymentMethodToDb(donationData.method),
          transaction_date: donationData.date,
          reference_number: donationData.referenceNumber || null,
          description: donationData.notes || null
        })
        .select()
        .single()

      if (error) throw error

      const newDonation: Donation = {
        ...donationData,
        id: data.id,
        userId: donorId
      }
      
      setDonations(prev => [newDonation, ...prev])
      return { success: true }
    } catch (err) {
      console.error('Error adding donation:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to add donation' }
    }
  }

  const updateDonation = async (id: string, updates: Partial<Donation>) => {
    try {
      const updateData: any = {}
      if (updates.amount !== undefined) updateData.amount = updates.amount
      if (updates.type) updateData.giving_type = mapGivingTypeToDb(updates.type)
      if (updates.method) updateData.payment_method = mapPaymentMethodToDb(updates.method)
      if (updates.date) updateData.transaction_date = updates.date
      if (updates.notes !== undefined) updateData.notes = updates.notes
      if (updates.referenceNumber !== undefined) updateData.reference_number = updates.referenceNumber

      const { error } = await supabase
        .from('giving')
        .update(updateData)
        .eq('id', id)

      if (error) throw error

      setDonations(prev => prev.map(donation => 
        donation.id === id ? { ...donation, ...updates } : donation
      ))
      return { success: true }
    } catch (err) {
      console.error('Error updating donation:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update donation' }
    }
  }

  const deleteDonation = async (id: string) => {
    try {
      const { error } = await supabase
        .from('giving')
        .delete()
        .eq('id', id)

      if (error) throw error

      setDonations(prev => prev.filter(donation => donation.id !== id))
      return { success: true }
    } catch (err) {
      console.error('Error deleting donation:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete donation' }
    }
  }

  useEffect(() => {
    fetchDonations()
  }, [])

  return {
    donations,
    loading,
    error,
    fetchDonations,
    addDonation,
    updateDonation,
    deleteDonation
  }
}

function mapGivingType(dbType: string): 'tithe' | 'offering' | 'building' | 'mission' | 'other' {
  const typeMap: Record<string, 'tithe' | 'offering' | 'building' | 'mission' | 'other'> = {
    'TITHE': 'tithe',
    'OFFERING': 'offering',
    'SPECIAL_OFFERING': 'offering',
    'DONATION': 'other'
  }
  return typeMap[dbType] || 'other'
}

function mapGivingTypeToDb(type: string): string {
  const typeMap: Record<string, string> = {
    'tithe': 'TITHE',
    'offering': 'OFFERING',
    'building': 'SPECIAL_OFFERING',
    'mission': 'DONATION',
    'other': 'DONATION'
  }
  return typeMap[type] || 'DONATION'
}

function mapPaymentMethod(dbMethod: string): 'cash' | 'check' | 'online' | 'bank_transfer' {
  const methodMap: Record<string, 'cash' | 'check' | 'online' | 'bank_transfer'> = {
    'CASH': 'cash',
    'CHECK': 'check',
    'ONLINE': 'online',
    'BANK_TRANSFER': 'bank_transfer'
  }
  return methodMap[dbMethod] || 'cash'
}

function mapPaymentMethodToDb(method: string): string {
  const methodMap: Record<string, string> = {
    'cash': 'CASH',
    'check': 'CHECK',
    'online': 'ONLINE',
    'bank_transfer': 'BANK_TRANSFER'
  }
  return methodMap[method] || 'CASH'
}
