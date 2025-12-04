"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, Users, CheckCircle, XCircle } from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface Event {
  id: string
  title: string
  description: string
  start_date: string
  end_date: string
  location: string
  max_attendees: number
  current_attendees: number
  registration_required: boolean
  status: string
  is_registered: boolean
}

interface EventRegistrationProps {
  memberId: string
}

export function EventRegistration({ memberId }: EventRegistrationProps) {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      setLoading(true)
      
      // Fetch upcoming events
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .gte('start_date', new Date().toISOString().split('T')[0])
        .eq('status', 'published')
        .order('start_date')

      if (eventsError) throw eventsError

      // Check registration status for each event
      const eventsWithRegistration = await Promise.all(
        (eventsData || []).map(async (event) => {
          const { data: registration } = await supabase
            .from('event_registrations')
            .select('id')
            .eq('event_id', event.id)
            .eq('member_id', memberId)
            .single()

          const { count: attendeeCount } = await supabase
            .from('event_registrations')
            .select('*', { count: 'exact', head: true })
            .eq('event_id', event.id)

          return {
            ...event,
            is_registered: !!registration,
            current_attendees: attendeeCount || 0
          }
        })
      )

      setEvents(eventsWithRegistration)
    } catch (error) {
      console.error('Error fetching events:', error)
      toast({
        title: "Error",
        description: "Failed to load events",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRegistration = async (eventId: string, isRegistered: boolean) => {
    try {
      setRegistering(eventId)

      if (isRegistered) {
        // Unregister
        const { error } = await supabase
          .from('event_registrations')
          .delete()
          .eq('event_id', eventId)
          .eq('member_id', memberId)

        if (error) throw error

        toast({
          title: "Unregistered",
          description: "You have been unregistered from this event",
        })
      } else {
        // Register
        const { error } = await supabase
          .from('event_registrations')
          .insert({
            event_id: eventId,
            member_id: memberId,
            registration_date: new Date().toISOString()
          })

        if (error) throw error

        toast({
          title: "Registered",
          description: "You have been registered for this event",
        })
      }

      // Refresh events
      await fetchEvents()
    } catch (error) {
      console.error('Error handling registration:', error)
      toast({
        title: "Error",
        description: "Failed to update registration",
        variant: "destructive",
      })
    } finally {
      setRegistering(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getEventStatus = (event: Event) => {
    const now = new Date()
    const startDate = new Date(event.start_date)
    const endDate = new Date(event.end_date)

    if (now > endDate) return { label: 'Past', variant: 'secondary' as const }
    if (now >= startDate && now <= endDate) return { label: 'Live', variant: 'default' as const }
    if (startDate.getTime() - now.getTime() <= 24 * 60 * 60 * 1000) return { label: 'Tomorrow', variant: 'outline' as const }
    return { label: 'Upcoming', variant: 'outline' as const }
  }

  const isEventFull = (event: Event) => {
    return event.max_attendees && event.current_attendees >= event.max_attendees
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading events...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Events
          </CardTitle>
          <CardDescription>
            Register for upcoming church events and activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Upcoming Events</h3>
              <p className="text-muted-foreground">
                Check back later for new events and activities
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => {
                const status = getEventStatus(event)
                const isFull = isEventFull(event)
                const canRegister = event.registration_required && !isFull && !event.is_registered

                return (
                  <div
                    key={event.id}
                    className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{event.title}</h3>
                          <Badge variant={status.variant}>{status.label}</Badge>
                          {event.is_registered && (
                            <Badge variant="default" className="bg-green-500">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Registered
                            </Badge>
                          )}
                        </div>
                        {event.description && (
                          <p className="text-muted-foreground text-sm mb-3">
                            {event.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(event.start_date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{formatTime(event.start_date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{event.location}</span>
                      </div>
                    </div>

                    {event.max_attendees && (
                      <div className="flex items-center gap-2 text-sm mb-4">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {event.current_attendees} / {event.max_attendees} attendees
                        </span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className={cn(
                              "h-2 rounded-full transition-all",
                              event.current_attendees / event.max_attendees >= 0.9
                                ? "bg-red-500"
                                : event.current_attendees / event.max_attendees >= 0.7
                                ? "bg-orange-500"
                                : "bg-green-500"
                            )}
                            style={{
                              width: `${Math.min(
                                (event.current_attendees / event.max_attendees) * 100,
                                100
                              )}%`
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isFull && (
                          <div className="flex items-center gap-1 text-sm text-red-600">
                            <XCircle className="h-4 w-4" />
                            <span>Event Full</span>
                          </div>
                        )}
                      </div>

                      {event.registration_required && (
                        <Button
                          onClick={() => handleRegistration(event.id, event.is_registered)}
                          disabled={registering === event.id || isFull}
                          variant={event.is_registered ? "outline" : "default"}
                          className="min-w-32"
                        >
                          {registering === event.id ? (
                            <div className="flex items-center gap-2">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Processing...
                            </div>
                          ) : event.is_registered ? (
                            "Unregister"
                          ) : isFull ? (
                            "Full"
                          ) : (
                            "Register"
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}






















