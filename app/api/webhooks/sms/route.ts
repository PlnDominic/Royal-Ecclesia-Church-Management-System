import { type NextRequest, NextResponse } from "next/server"
import { SMSService } from "@/lib/integrations/sms"
import { CommunicationService } from "@/lib/integrations/communication"

const sms = new SMSService()
const communication = new CommunicationService()

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const payload = Object.fromEntries(formData.entries())

    const statusUpdate = sms.parseWebhookPayload(payload)

    if (statusUpdate && statusUpdate.messageId && statusUpdate.status) {
      await communication.updateDeliveryStatus(statusUpdate.messageId, statusUpdate.status, statusUpdate.timestamp)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("SMS webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
