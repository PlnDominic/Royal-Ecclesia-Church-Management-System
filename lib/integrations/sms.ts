import { DeliveryStatus } from "@/lib/constants"

interface SMSMessage {
  to: string
  body: string
  from?: string
}

interface TwilioResponse {
  sid: string
  status: string
  error_code?: string
  error_message?: string
}

export class SMSService {
  private accountSid: string
  private authToken: string
  private fromNumber: string
  private baseUrl: string

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID!
    this.authToken = process.env.TWILIO_AUTH_TOKEN!
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER!
    this.baseUrl = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}`
  }

  async sendSMS(message: SMSMessage): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const auth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString("base64")

      const response = await fetch(`${this.baseUrl}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: message.to,
          From: message.from || this.fromNumber,
          Body: message.body,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        return { success: false, error: error.message || "Failed to send SMS" }
      }

      const data: TwilioResponse = await response.json()
      return {
        success: true,
        messageId: data.sid,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  parseWebhookPayload(payload: any): {
    messageId?: string
    status?: DeliveryStatus
    timestamp?: number
    recipientId?: string
  } | null {
    try {
      return {
        messageId: payload.MessageSid,
        status: this.mapTwilioStatus(payload.MessageStatus),
        timestamp: Date.now(),
        recipientId: payload.To,
      }
    } catch (error) {
      console.error("Error parsing SMS webhook:", error)
      return null
    }
  }

  private mapTwilioStatus(status: string): DeliveryStatus {
    switch (status) {
      case "sent":
        return DeliveryStatus.SENT
      case "delivered":
        return DeliveryStatus.DELIVERED
      case "failed":
      case "undelivered":
        return DeliveryStatus.FAILED
      default:
        return DeliveryStatus.PENDING
    }
  }
}
