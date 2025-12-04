import { NextRequest } from "next/server"
import { z } from "zod"
import crypto from "crypto"
import { createClient } from "@supabase/supabase-js"

import { createErrorResponse, createSuccessResponse, handleApiError, withPermission } from "@/lib/api-utils"

const createTokenSchema = z.object({
  email: z.string().email().optional(),
  expiresInDays: z.number().int().min(1).max(60).optional(),
  metadata: z.record(z.any()).optional(),
})

function resolveAppUrl() {
  const envUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined)

  return envUrl || "http://localhost:3000"
}

function isValidUuid(value: string | undefined | null) {
  if (!value) return false
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export const POST = withPermission("memberIntakeTokens", "create")(
  async (req: NextRequest, session: any) => {
    try {
      const json = await req.json()
      const { email, expiresInDays = 14, metadata } = createTokenSchema.parse(json)

      console.log("[member-intake] Incoming token request", {
        email,
        expiresInDays,
        hasMetadata: Boolean(metadata),
        sessionUserId: session?.user?.id,
      })

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

      if (!supabaseUrl || !supabaseServiceKey) {
        console.error("[member-intake] Missing Supabase configuration")
        return createErrorResponse("Supabase configuration is missing", 500)
      }

      const supabase = createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false },
      })

      let createdById: string | undefined

      if (isValidUuid(session?.user?.id)) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", session.user.id)
          .maybeSingle()

        if (profileError) {
          console.warn("[member-intake] Failed to verify session profile", profileError)
        }

        if (profile?.id) {
          createdById = profile.id
          console.log("[member-intake] Using session profile as creator", { createdById })
        }
      }

      if (!createdById) {
        const { data: fallbackProfile, error: fallbackError } = await supabase
          .from("profiles")
          .select("id")
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle()

        if (fallbackError) {
          console.error("[member-intake] Failed to find fallback profile", fallbackError)
        }

        createdById = fallbackProfile?.id

        if (createdById) {
          console.log("[member-intake] Using fallback profile as creator", { createdById })
        }
      }

      if (!createdById) {
        console.error("[member-intake] No profile available to assign as creator")
        return createErrorResponse("No profiles available to assign intake token", 500)
      }

      const tokenValue = crypto.randomBytes(24).toString("base64url")
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + expiresInDays)

      const { data: inserted, error: insertError } = await supabase
        .from("member_intake_tokens")
        .insert({
          token: tokenValue,
          email: email ?? null,
          metadata: metadata ?? null,
          expires_at: expiresAt.toISOString(),
          created_by: createdById,
        })
        .select("token, expires_at")
        .maybeSingle()

      if (insertError || !inserted) {
        console.error("[member-intake] Token insert failed", insertError)
        return createErrorResponse(insertError?.message || "Failed to create intake token", 500)
      }

      console.log("[member-intake] Token created", {
        createdById,
        token: inserted.token,
        expiresAt: inserted.expires_at,
      })

      const url = `${resolveAppUrl()}/member-intake?token=${encodeURIComponent(inserted.token)}`

      console.log("[member-intake] Generated intake URL", { url })

      return createSuccessResponse({
        token: inserted.token,
        url,
        expiresAt: inserted.expires_at ?? expiresAt.toISOString(),
      })
    } catch (error) {
      console.error("[member-intake] Token generation failed", error)
      if (error instanceof z.ZodError) {
        return createErrorResponse(error.errors.map((e) => e.message).join(", "), 400)
      }
      return handleApiError(error)
    }
  },
)
