import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Mock WhatsApp webhook processing
    console.log('WhatsApp webhook received:', body)
    
    return NextResponse.json({ 
      message: 'WhatsApp webhook processed successfully',
      status: 'received'
    })
  } catch (error) {
    console.error('WhatsApp webhook error:', error)
    return NextResponse.json(
      { error: 'Failed to process WhatsApp webhook' },
      { status: 500 }
    )
  }
}