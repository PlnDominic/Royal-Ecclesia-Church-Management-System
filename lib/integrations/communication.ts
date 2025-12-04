import { WhatsAppService } from "./whatsapp"
import { SMSService } from "./sms"
import { EmailService } from "./email"
import { CommunicationChannel, DeliveryStatus } from "@/lib/constants"
import { prisma } from "@/lib/prisma"

interface CommunicationMessage {
  recipientId: string
  subject?: string
  content: string
  channel: CommunicationChannel
  templateId?: string
  templateData?: Record<string, any>
  fallbackChannel?: CommunicationChannel
}

export class CommunicationService {
  private whatsapp: WhatsAppService
  private sms: SMSService
  private email: EmailService

  constructor() {
    this.whatsapp = new WhatsAppService()
    this.sms = new SMSService()
    this.email = new EmailService()
  }

  async sendMessage(
    branchId: string,
    message: CommunicationMessage,
    userId: string,
  ): Promise<{ success: boolean; communicationId?: string; error?: string }> {
    try {
      // Get recipient details
      const member = await prisma.member.findUnique({
        where: { id: message.recipientId },
        select: {
          id: true,
          email: true,
          phone: true,
          whatsappConsent: true,
          smsConsent: true,
          emailConsent: true,
          branch: {
            select: {
              whatsappEnabled: true,
              smsEnabled: true,
              emailEnabled: true,
            },
          },
        },
      })

      if (!member) {
        return { success: false, error: "Member not found" }
      }

      // Check consent and branch settings
      const canSend = this.checkSendPermission(member, message.channel)
      if (!canSend.allowed) {
        return { success: false, error: canSend.reason }
      }

      // Create communication record
      const communication = await prisma.communication.create({
        data: {
          branchId,
          recipientId: message.recipientId,
          senderId: userId,
          channel: message.channel,
          subject: message.subject,
          content: message.content,
          status: DeliveryStatus.PENDING,
          templateId: message.templateId,
          templateData: message.templateData as any,
        },
      })

      // Send message
      const result = await this.sendViaChannel(member, message)

      // Update communication record
      await prisma.communication.update({
        where: { id: communication.id },
        data: {
          status: result.success ? DeliveryStatus.SENT : DeliveryStatus.FAILED,
          externalMessageId: result.messageId,
          errorMessage: result.error,
          sentAt: result.success ? new Date() : undefined,
        },
      })

      // Try fallback if primary failed
      if (!result.success && message.fallbackChannel) {
        const fallbackMessage = { ...message, channel: message.fallbackChannel }
        const fallbackResult = await this.sendViaChannel(member, fallbackMessage)

        if (fallbackResult.success) {
          await prisma.communication.create({
            data: {
              branchId,
              recipientId: message.recipientId,
              senderId: userId,
              channel: message.fallbackChannel,
              subject: message.subject,
              content: message.content,
              status: DeliveryStatus.SENT,
              externalMessageId: fallbackResult.messageId,
              sentAt: new Date(),
              parentCommunicationId: communication.id,
            },
          })

          return { success: true, communicationId: communication.id }
        }
      }

      return result.success
        ? { success: true, communicationId: communication.id }
        : { success: false, error: result.error }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  private async sendViaChannel(
    member: any,
    message: CommunicationMessage,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    switch (message.channel) {
      case CommunicationChannel.WHATSAPP:
        if (!member.phone) {
          return { success: false, error: "No phone number available" }
        }
        return message.templateId
          ? this.whatsapp.sendTemplateMessage(member.phone, message.templateId, "en", message.templateData)
          : this.whatsapp.sendTextMessage(member.phone, message.content)

      case CommunicationChannel.SMS:
        if (!member.phone) {
          return { success: false, error: "No phone number available" }
        }
        return this.sms.sendSMS({ to: member.phone, body: message.content })

      case CommunicationChannel.EMAIL:
        if (!member.email) {
          return { success: false, error: "No email address available" }
        }
        return this.email.sendEmail({
          to: member.email,
          subject: message.subject || "Church Communication",
          html: message.content,
          templateId: message.templateId,
          dynamicTemplateData: message.templateData,
        })

      default:
        return { success: false, error: "Unsupported communication channel" }
    }
  }

  private checkSendPermission(member: any, channel: CommunicationChannel): { allowed: boolean; reason?: string } {
    // Check branch settings
    switch (channel) {
      case CommunicationChannel.WHATSAPP:
        if (!member.branch.whatsappEnabled) {
          return { allowed: false, reason: "WhatsApp not enabled for this branch" }
        }
        if (!member.whatsappConsent) {
          return { allowed: false, reason: "Member has not consented to WhatsApp messages" }
        }
        break

      case CommunicationChannel.SMS:
        if (!member.branch.smsEnabled) {
          return { allowed: false, reason: "SMS not enabled for this branch" }
        }
        if (!member.smsConsent) {
          return { allowed: false, reason: "Member has not consented to SMS messages" }
        }
        break

      case CommunicationChannel.EMAIL:
        if (!member.branch.emailEnabled) {
          return { allowed: false, reason: "Email not enabled for this branch" }
        }
        if (!member.emailConsent) {
          return { allowed: false, reason: "Member has not consented to email messages" }
        }
        break
    }

    return { allowed: true }
  }

  async updateDeliveryStatus(externalMessageId: string, status: DeliveryStatus, timestamp?: number): Promise<void> {
    await prisma.communication.updateMany({
      where: { externalMessageId },
      data: {
        status,
        deliveredAt: status === DeliveryStatus.DELIVERED ? new Date(timestamp || Date.now()) : undefined,
        readAt: status === DeliveryStatus.READ ? new Date(timestamp || Date.now()) : undefined,
      },
    })
  }
}
