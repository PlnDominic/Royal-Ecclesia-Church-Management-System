import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    // Using the supabase instance from lib/supabase.ts
    
    // Get query parameters
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const assignedTo = searchParams.get('assignedTo')

    let query = supabase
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

    // Apply filters
    if (status) {
      query = query.eq('status', status)
    }
    if (priority) {
      query = query.eq('priority', priority)
    }
    if (assignedTo) {
      query = query.eq('assigned_to', assignedTo)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching follow-ups:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error in follow-ups API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Using the supabase instance from lib/supabase.ts
    const body = await request.json()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's branch_id
    const { data: profile } = await supabase
      .from('profiles')
      .select('branch_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('follow_ups')
      .insert({
        member_id: body.memberId,
        type: body.type,
        priority: body.priority,
        status: body.status || 'pending',
        assigned_to: body.assignedTo,
        due_date: body.dueDate,
        description: body.description,
        notes: body.notes,
        communication_channel: body.communicationChannel,
        branch_id: profile.branch_id,
        related_event_id: body.relatedEventId,
        created_by: user.id
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating follow-up:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('Error in follow-ups POST API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
