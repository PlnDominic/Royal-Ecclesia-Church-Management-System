import { DeliveryStatus } from "@/lib/constants"

interface WhatsAppMessage {
  to: string
  type: "text" | "template"
  text?: {
    body: string
  }
  template?: {
    name: string
    language: {
      code: string
    }
    components?: any[]
  }
}

interface WhatsAppResponse {
  messaging_product: string
  contacts: Array<{
    input: string
    wa_id: string
  }>
  messages: Array<{
    id: string
  }>
}

export class WhatsAppService {
  private accessToken: string
  private phoneNumberId: string
  private baseUrl = "https://graph.facebook.com/v18.0"

  constructor() {
    this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN!
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!
  }

  async sendMessage(message: WhatsAppMessage): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/${this.phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          ...message,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        return { success: false, error: error.error?.message || "Failed to send message" }
      }

      const data: WhatsAppResponse = await response.json()
      return {
        success: true,
        messageId: data.messages[0]?.id,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async sendTextMessage(
    to: string,
    message: string,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.sendMessage({
      to,
      type: "text",
      text: { body: message },
    })
  }

  async sendTemplateMessage(
    to: string,
    templateName: string,
    languageCode = "en",
    components?: any[],
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    return this.sendMessage({
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: languageCode },
        components,
      },
    })
  }

  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN

    if (mode === "subscribe" && token === verifyToken) {
      return challenge
    }

    return null
  }

  parseWebhookPayload(payload: any): {
    messageId?: string
    status?: DeliveryStatus
    timestamp?: number
    recipientId?: string
  } | null {
    try {
      const entry = payload.entry?.[0]
      const changes = entry?.changes?.[0]
      const value = changes?.value

      // Handle status updates
      if (value?.statuses) {
        const status = value.statuses[0]
        return {
          messageId: status.id,
          status: this.mapWhatsAppStatus(status.status),
          timestamp: status.timestamp,
          recipientId: status.recipient_id,
        }
      }

      return null
    } catch (error) {
      console.error("Error parsing WhatsApp webhook:", error)
      return null
    }
  }

  private mapWhatsAppStatus(status: string): DeliveryStatus {
    switch (status) {
      case "sent":
        return DeliveryStatus.SENT
      case "delivered":
        return DeliveryStatus.DELIVERED
      case "read":
        return DeliveryStatus.READ
      case "failed":
        return DeliveryStatus.FAILED
      default:
        return DeliveryStatus.PENDING
    }
  }
}
