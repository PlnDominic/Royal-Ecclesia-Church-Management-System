import { type NextRequest, NextResponse } from "next/server"
import { PaymentService } from "@/lib/integrations/payment"
import { prisma } from "@/lib/prisma"
import crypto from "crypto"

const payment = new PaymentService()

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const signature = request.headers.get("x-paystack-signature")

    // Verify webhook signature
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
      .update(JSON.stringify(payload))
      .digest("hex")

    if (hash !== signature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const webhookData = payment.parseWebhookPayload(payload)

    if (webhookData && webhookData.event === "charge.success") {
      // Update giving record
      await prisma.giving.updateMany({
        where: {
          paymentReference: webhookData.reference,
          status: "PENDING",
        },
        data: {
          status: "COMPLETED",
          paidAt: new Date(),
          paymentMethod: "CARD", // or map from webhook data
          notes: `Payment completed via ${webhookData.reference}`,
        },
      })

      // Create audit log
      await prisma.auditLog.create({
        data: {
          action: "PAYMENT_COMPLETED",
          entityType: "GIVING",
          entityId: webhookData.reference,
          details: {
            amount: webhookData.amount,
            reference: webhookData.reference,
            customer: webhookData.customer,
          },
        },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Payment webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
