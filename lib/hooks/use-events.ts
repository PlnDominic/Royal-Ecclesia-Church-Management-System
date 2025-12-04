"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  type: 'service' | 'meeting' | 'conference' | 'social' | 'other'
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  attendees: number
  maxAttendees?: number
  organizer: string
  eventDate: string
  endDate?: string
  isAllDay: boolean
}

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('events')
        .select(`
          id,
          title,
          description,
          event_date,
          end_date,
          location,
          event_type,
          is_all_day,
          created_at
        `)
        .order('event_date', { ascending: true })

      if (error) throw error

      const formattedEvents: Event[] = data?.map(event => {
        const eventDate = new Date(event.event_date)
        const endDate = event.end_date ? new Date(event.end_date) : null
        const now = new Date()
        
        let status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled' = 'upcoming'
        if (eventDate < now) {
          status = endDate && endDate > now ? 'ongoing' : 'completed'
        }

        return {
          id: event.id,
          title: event.title,
          description: event.description || '',
          date: eventDate.toISOString().split('T')[0],
          time: eventDate.toTimeString().split(' ')[0].substring(0, 5),
          location: event.location || '',
          type: mapEventType(event.event_type),
          status,
          attendees: 0, // This would need an event_attendees table
          maxAttendees: undefined,
          organizer: 'Organizer', // Will need to fetch separately if needed
          eventDate: event.event_date,
          endDate: event.end_date,
          isAllDay: event.is_all_day
        }
      }) || []

      setEvents(formattedEvents)
    } catch (err) {
      console.error('Error fetching events:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }

  const addEvent = async (eventData: Omit<Event, 'id'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const eventDateTime = new Date(`${eventData.date}T${eventData.time}`)
      
      const { data, error } = await supabase
        .from('events')
        .insert({
          title: eventData.title,
          description: eventData.description,
          event_date: eventDateTime.toISOString(),
          end_date: eventData.endDate ? new Date(eventData.endDate).toISOString() : null,
          location: eventData.location,
          event_type: mapEventTypeToDb(eventData.type),
          is_all_day: eventData.isAllDay,
          created_by: user.id
        })
        .select()
        .single()

      if (error) throw error

      const newEvent: Event = {
        ...eventData,
        id: data.id,
        eventDate: data.event_date
      }
      
      setEvents(prev => [newEvent, ...prev])
      return { success: true }
    } catch (err) {
      console.error('Error adding event:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to add event' }
    }
  }

  const updateEvent = async (id: string, updates: Partial<Event>) => {
    try {
      const eventDateTime = updates.date && updates.time 
        ? new Date(`${updates.date}T${updates.time}`)
        : null

      const updateData: any = {}
      if (updates.title) updateData.title = updates.title
      if (updates.description) updateData.description = updates.description
      if (eventDateTime) updateData.event_date = eventDateTime.toISOString()
      if (updates.location) updateData.location = updates.location
      if (updates.type) updateData.event_type = mapEventTypeToDb(updates.type)
      if (updates.endDate) updateData.end_date = new Date(updates.endDate).toISOString()

      const { error } = await supabase
        .from('events')
        .update(updateData)
        .eq('id', id)

      if (error) throw error

      setEvents(prev => prev.map(event => 
        event.id === id ? { ...event, ...updates } : event
      ))
      return { success: true }
    } catch (err) {
      console.error('Error updating event:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update event' }
    }
  }

  const deleteEvent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', id)

      if (error) throw error

      setEvents(prev => prev.filter(event => event.id !== id))
      return { success: true }
    } catch (err) {
      console.error('Error deleting event:', err)
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete event' }
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  return {
    events,
    loading,
    error,
    fetchEvents,
    addEvent,
    updateEvent,
    deleteEvent
  }
}

function mapEventType(dbType: string): 'service' | 'meeting' | 'conference' | 'social' | 'other' {
  const typeMap: Record<string, 'service' | 'meeting' | 'conference' | 'social' | 'other'> = {
    'SERVICE': 'service',
    'MEETING': 'meeting',
    'CELEBRATION': 'social',
    'OUTREACH': 'other',
    'OTHER': 'other'
  }
  return typeMap[dbType] || 'other'
}

function mapEventTypeToDb(type: string): string {
  const typeMap: Record<string, string> = {
    'service': 'SERVICE',
    'meeting': 'MEETING',
    'conference': 'MEETING',
    'social': 'CELEBRATION',
    'other': 'OTHER'
  }
  return typeMap[type] || 'OTHER'
}
