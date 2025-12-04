import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Using the supabase instance from lib/supabase.ts
    const body = await request.json()
    const { id } = params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const updateFields: any = { ...body }
    
    // If status is being updated to completed, set completed_date
    if (body.status === 'completed' && !body.completedDate) {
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
      console.error('Error updating follow-up:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('Error in follow-up PUT API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Using the supabase instance from lib/supabase.ts
    const { id } = params

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { error } = await supabase
      .from('follow_ups')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting follow-up:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Follow-up deleted successfully' })
  } catch (error) {
    console.error('Error in follow-up DELETE API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
