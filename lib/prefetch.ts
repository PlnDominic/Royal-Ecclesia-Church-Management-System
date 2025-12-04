/**
 * Prefetching utilities for seamless navigation
 */

import { supabase } from './supabase'

export const prefetch = {
  /**
   * Prefetch members data
   */
  members: async () => {
    return supabase
      .from('profiles')
      .select(`
        id,
        first_name,
        last_name,
        email,
        role,
        phone,
        profile_photo_url,
        is_active,
        members (
          id,
          membership_date
        )
      `)
      .limit(50)
      .order('created_at', { ascending: false })
  },

  /**
   * Prefetch dashboard stats
   */
  dashboardStats: async () => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())

    return Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('attendance').select('*', { count: 'exact', head: true }).eq('status', 'PRESENT').gte('service_date', startOfWeek.toISOString()),
    ])
  },

  /**
   * Prefetch events
   */
  events: async () => {
    return supabase
      .from('events')
      .select('*')
      .gte('start_date', new Date().toISOString())
      .order('start_date', { ascending: true })
      .limit(20)
  },

  /**
   * Prefetch attendance records
   */
  attendance: async () => {
    return supabase
      .from('attendance')
      .select(`
        id,
        service_date,
        service_type,
        status
      `)
      .order('service_date', { ascending: false })
      .limit(50)
  }
}

/**
 * Hook for prefetching data on hover
 */
export function usePrefetch() {
  const prefetchOnHover = (key: keyof typeof prefetch) => {
    return {
      onMouseEnter: () => {
        // Prefetch data when user hovers over link
        prefetch[key]()
      }
    }
  }

  return { prefetchOnHover }
}
