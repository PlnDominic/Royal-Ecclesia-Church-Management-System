import { DeliveryStatus } from "@/lib/constants"

interface EmailMessage {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
  templateId?: string
  dynamicTemplateData?: Record<string, any>
}

interface SendGridResponse {
  message: string
}

export class EmailService {
  private apiKey: string
  private fromEmail: string
  private baseUrl = "https://api.sendgrid.com/v3"

  constructor() {
    this.apiKey = process.env.SENDGRID_API_KEY!
    this.fromEmail = process.env.SENDGRID_FROM_EMAIL!
  }

  async sendEmail(message: EmailMessage): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const payload = {
        personalizations: [
          {
            to: Array.isArray(message.to) ? message.to.map((email) => ({ email })) : [{ email: message.to }],
            dynamic_template_data: message.dynamicTemplateData || {},
          },
        ],
        from: { email: message.from || this.fromEmail },
        subject: message.subject,
        content: message.html
          ? [{ type: "text/html", value: message.html }]
          : message.text
            ? [{ type: "text/plain", value: message.text }]
            : undefined,
        template_id: message.templateId,
      }

      const response = await fetch(`${this.baseUrl}/mail/send`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        return { success: false, error: error.errors?.[0]?.message || "Failed to send email" }
      }

      // SendGrid returns 202 with no body on success
      const messageId = response.headers.get("x-message-id") || `email-${Date.now()}`
      return {
        success: true,
        messageId,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  parseWebhookPayload(events: any[]): Array<{
    messageId?: string
    status?: DeliveryStatus
    timestamp?: number
    recipientId?: string
  }> {
    return events.map((event) => ({
      messageId: event.sg_message_id,
      status: this.mapSendGridEvent(event.event),
      timestamp: event.timestamp,
      recipientId: event.email,
    }))
  }

  private mapSendGridEvent(event: string): DeliveryStatus {
    switch (event) {
      case "delivered":
        return DeliveryStatus.DELIVERED
      case "opened":
        return DeliveryStatus.READ
      case "bounce":
      case "dropped":
        return DeliveryStatus.FAILED
      default:
        return DeliveryStatus.SENT
    }
  }
}
