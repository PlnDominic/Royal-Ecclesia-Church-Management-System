interface PaymentIntent {
  amount: number
  currency: string
  email: string
  reference?: string
  metadata?: Record<string, any>
  callback_url?: string
}

interface PaystackResponse {
  status: boolean
  message: string
  data: {
    authorization_url: string
    access_code: string
    reference: string
  }
}

interface PaymentVerification {
  status: boolean
  message: string
  data: {
    id: number
    status: string
    reference: string
    amount: number
    gateway_response: string
    paid_at: string
    created_at: string
    channel: string
    currency: string
    customer: {
      id: number
      email: string
    }
  }
}

export class PaymentService {
  private secretKey: string
  private publicKey: string
  private baseUrl = "https://api.paystack.co"

  constructor() {
    this.secretKey = process.env.PAYSTACK_SECRET_KEY!
    this.publicKey = process.env.PAYSTACK_PUBLIC_KEY!
  }

  async initializePayment(payment: PaymentIntent): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: payment.amount * 100, // Convert to kobo
          email: payment.email,
          currency: payment.currency,
          reference: payment.reference,
          metadata: payment.metadata,
          callback_url: payment.callback_url,
        }),
      })

      const data: PaystackResponse = await response.json()

      if (!data.status) {
        return { success: false, error: data.message }
      }

      return {
        success: true,
        data: {
          authorizationUrl: data.data.authorization_url,
          accessCode: data.data.access_code,
          reference: data.data.reference,
        },
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async verifyPayment(reference: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/transaction/verify/${reference}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
        },
      })

      const data: PaymentVerification = await response.json()

      if (!data.status) {
        return { success: false, error: data.message }
      }

      return {
        success: true,
        data: {
          id: data.data.id,
          status: data.data.status,
          reference: data.data.reference,
          amount: data.data.amount / 100, // Convert from kobo
          gatewayResponse: data.data.gateway_response,
          paidAt: data.data.paid_at,
          channel: data.data.channel,
          currency: data.data.currency,
          customer: data.data.customer,
        },
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  parseWebhookPayload(payload: any): {
    event: string
    reference: string
    status: string
    amount: number
    customer: { email: string }
  } | null {
    try {
      return {
        event: payload.event,
        reference: payload.data.reference,
        status: payload.data.status,
        amount: payload.data.amount / 100,
        customer: payload.data.customer,
      }
    } catch (error) {
      console.error("Error parsing payment webhook:", error)
      return null
    }
  }
}
