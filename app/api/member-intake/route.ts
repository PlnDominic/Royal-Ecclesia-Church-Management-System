import { NextRequest } from "next/server"
import { z } from "zod"
import { createClient } from "@supabase/supabase-js"
import { Buffer } from "node:buffer"

import { createErrorResponse, createSuccessResponse, handleApiError } from "@/lib/api-utils"

const familyRelationships = ["spouse", "parent", "child", "sibling", "guardian", "other"] as const
const milestoneTypes = ["BAPTISM", "MEMBERSHIP", "CONFIRMATION", "MARRIAGE", "ORDINATION", "OTHER"] as const
const skillCategories = [
  "music",
  "teaching",
  "administration",
  "hospitality",
  "technical",
  "outreach",
  "children",
  "youth",
  "seniors",
  "other",
] as const
const skillProficiencyLevels = ["beginner", "intermediate", "advanced", "expert"] as const
const profilePhotoBucket = process.env.SUPABASE_PROFILE_PHOTO_BUCKET || "member-photos"

const profilePhotoSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string().min(1),
  base64: z.string().min(1),
})

const familyConnectionSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  relationship: z.enum(familyRelationships),
  notes: z.string().optional(),
})

const ministrySchema = z.object({
  ministryName: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isActive: z.boolean().optional(),
  notes: z.string().optional(),
})

const milestoneSchema = z.object({
  type: z.enum(milestoneTypes),
  date: z.string().optional(),
  location: z.string().optional(),
  officiant: z.string().optional(),
  notes: z.string().optional(),
})

const skillSchema = z.object({
  name: z.string().min(1),
  category: z.enum(skillCategories),
  proficiency: z.enum(skillProficiencyLevels),
  experienceYears: z.number().int().min(0).optional(),
  available: z.boolean().optional(),
  notes: z.string().optional(),
})

const submissionSchema = z.object({
  token: z.string().min(1).optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  region: z.string().min(1),
  dateOfBirth: z.string().optional(),
  maritalStatus: z.string().optional(),
  occupation: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
  householdSize: z.number().int().min(1).optional(),
  notes: z.string().optional(),
  familyConnections: z.array(familyConnectionSchema).optional(),
  ministries: z.array(ministrySchema).optional(),
  spiritualMilestones: z.array(milestoneSchema).optional(),
  skills: z.array(skillSchema).optional(),
  profilePhoto: profilePhotoSchema.optional(),
  extraData: z.record(z.any()).optional(),
})

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

function createServiceClient() {
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error("[member-intake] Missing Supabase configuration")
    return null
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  })
}

export async function GET(req: NextRequest) {
  try {
    const tokenValue = req.nextUrl.searchParams.get("token")

    if (!tokenValue) {
      return createErrorResponse("Token is required", 400)
    }

    const supabase = createServiceClient()
    if (!supabase) {
      return createErrorResponse("Supabase configuration is missing", 500)
    }

    const { data: token, error: tokenError } = await supabase
      .from("member_intake_tokens")
      .select("id, email, metadata, expires_at, used_at, created_at")
      .eq("token", tokenValue)
      .maybeSingle()

    if (tokenError) {
      console.error("[member-intake] Failed to fetch token", tokenError)
      return createErrorResponse("Failed to fetch intake token", 500)
    }

    if (!token) {
      return createErrorResponse("Invalid intake link", 404)
    }

    if (token.used_at) {
      return createErrorResponse("This intake link has already been used", 410)
    }

    if (token.expires_at && new Date(token.expires_at) < new Date()) {
      return createErrorResponse("This intake link has expired", 410)
    }

    return createSuccessResponse({
      email: token.email,
      metadata: token.metadata,
      createdAt: token.created_at,
    })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = submissionSchema.parse(body)

    const supabase = createServiceClient()
    if (!supabase) {
      return createErrorResponse("Supabase configuration is missing", 500)
    }

    const tokenValue = data.token?.trim() || null

    let tokenRecord: { id: string } | null = null

    if (tokenValue) {
      const { data: token, error: tokenError } = await supabase
        .from("member_intake_tokens")
        .select("id, token, expires_at, used_at")
        .eq("token", tokenValue)
        .maybeSingle()

      if (tokenError) {
        console.error("[member-intake] Failed to fetch token", tokenError)
        return createErrorResponse("Failed to fetch intake token", 500)
      }

      if (!token) {
        return createErrorResponse("Invalid intake link", 404)
      }

      if (token.used_at) {
        return createErrorResponse("This intake link has already been used", 410)
      }

      if (token.expires_at && new Date(token.expires_at) < new Date()) {
        return createErrorResponse("This intake link has expired", 410)
      }

      tokenRecord = { id: token.id }
    }

    const residentialAddress = [data.address, data.city, data.region]
      .filter((value) => Boolean(value && value.trim()))
      .join(", ")

    const maritalStatus = data.maritalStatus && data.maritalStatus.trim().length > 0 ? data.maritalStatus : "SINGLE"
    const dateOfBirthValue = data.dateOfBirth && data.dateOfBirth.trim().length > 0 ? data.dateOfBirth : null
    const emailValue = data.email && data.email.trim().length > 0 ? data.email : null
    const phoneValue = data.phone && data.phone.trim().length > 0 ? data.phone : null
    const membershipDate = new Date().toISOString().split("T")[0]

    const { data: profileRecord, error: profileError } = await supabase
      .from("profiles")
      .insert({
        first_name: data.firstName,
        last_name: data.lastName,
        email: emailValue,
        phone: phoneValue,
        role: "MEMBER",
        is_active: true,
        address: residentialAddress.length > 0 ? residentialAddress : null,
        date_of_birth: dateOfBirthValue,
      })
      .select("id")
      .single()

    if (profileError || !profileRecord) {
      return createErrorResponse(profileError?.message || "Failed to create member profile", 500)
    }

    const { error: memberError } = await supabase
      .from("members")
      .insert({
        profile_id: profileRecord.id,
        membership_date: membershipDate,
        marital_status: maritalStatus,
        department: "",
        emergency_contact: data.emergencyContact ?? null,
        emergency_phone: data.emergencyPhone ?? null,
      })

    if (memberError) {
      await supabase.from("profiles").delete().eq("id", profileRecord.id)
      return createErrorResponse(memberError.message || "Failed to create member record", 500)
    }


    const extraDataPayload: Record<string, any> = {
      ...(data.extraData ?? {}),
      supabaseProfileId: profileRecord.id,
    }

    let uploadedPhotoPath: string | null = null
    let profilePhotoUrl: string | null = null

    if (data.profilePhoto) {
      try {
        const fileExtension = data.profilePhoto.fileName.split(".").pop()?.toLowerCase() || "jpg"
        const normalizedExtension = fileExtension.replace(/[^a-z0-9]/g, "") || "jpg"
        const storagePath = `profile-photos/${profileRecord.id}-${Date.now()}.${normalizedExtension}`
        const photoBuffer = Buffer.from(data.profilePhoto.base64, "base64")

        const attemptUpload = async () => {
          return supabase.storage.from(profilePhotoBucket).upload(storagePath, photoBuffer, {
            cacheControl: "3600",
            upsert: true,
            contentType: data.profilePhoto.contentType,
          })
        }

        let { error: uploadError } = await attemptUpload()

        if (uploadError && uploadError.message?.toLowerCase().includes("bucket not found")) {
          const { error: createBucketError } = await supabase.storage.createBucket(profilePhotoBucket, {
            public: true,
            fileSizeLimit: 5 * 1024 * 1024,
            allowedMimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp", "image/avif"],
          })

          if (createBucketError && !createBucketError.message?.toLowerCase().includes("already exists")) {
            throw createBucketError
          }

          const retry = await attemptUpload()
          uploadError = retry.error
        }

        if (uploadError) {
          throw uploadError
        }

        uploadedPhotoPath = storagePath

        const {
          data: { publicUrl },
        } = supabase.storage.from(profilePhotoBucket).getPublicUrl(storagePath)

        profilePhotoUrl = publicUrl

        const photoAlt = `${data.firstName} ${data.lastName}`.trim() || "Member profile photo"

        const { error: updatePhotoError } = await supabase
          .from("profiles")
          .update({
            profile_photo_url: publicUrl,
            profile_photo_alt: photoAlt,
          })
          .eq("id", profileRecord.id)

        if (updatePhotoError) {
          throw updatePhotoError
        }

        extraDataPayload.profilePhoto = {
          status: "uploaded",
          storagePath,
          publicUrl,
        }
      } catch (photoError) {
        if (uploadedPhotoPath) {
          await supabase.storage.from(profilePhotoBucket).remove([uploadedPhotoPath])
        }

        await supabase.from("members").delete().eq("profile_id", profileRecord.id)
        await supabase.from("profiles").delete().eq("id", profileRecord.id)

        throw photoError
      }
    }

    const insertedFamilyConnectionIds: string[] = []
    const insertedMemberMinistryIds: string[] = []
    const insertedMilestoneIds: string[] = []
    const insertedSkillIds: string[] = []

    const familyConnectionResults: any[] = []
    const ministryResults: any[] = []
    const milestoneResults: any[] = []
    const skillResults: any[] = []

    try {
      const familyConnectionsInput = data.familyConnections ?? []
      for (const connection of familyConnectionsInput) {
        let resolvedProfileId: string | null = null

        if (connection.email) {
          const { data: relatedByEmail, error: emailLookupError } = await supabase
            .from("profiles")
            .select("id")
            .eq("email", connection.email)
            .maybeSingle()

          if (emailLookupError) {
            throw emailLookupError
          }

          if (relatedByEmail?.id) {
            resolvedProfileId = relatedByEmail.id
          }
        }

        if (!resolvedProfileId && connection.name) {
          const nameParts = connection.name.trim().split(/\s+/)
          const firstName = nameParts.shift()
          const lastName = nameParts.join(" ")

          if (firstName) {
            let profileQuery = supabase
              .from("profiles")
              .select("id, first_name, last_name")
              .ilike("first_name", `${firstName}%`)
              .limit(1)

            if (lastName) {
              profileQuery = profileQuery.ilike("last_name", `${lastName}%`)
            }

            const { data: relatedByName, error: nameLookupError } = await profileQuery

            if (nameLookupError) {
              throw nameLookupError
            }

            if (relatedByName && relatedByName.length > 0) {
              resolvedProfileId = relatedByName[0].id
            }
          }
        }

        if (resolvedProfileId) {
          const { data: insertedConnection, error: connectionInsertError } = await supabase
            .from("family_connections")
            .insert({
              member_id: profileRecord.id,
              related_member_id: resolvedProfileId,
              relationship_type: connection.relationship,
              notes: connection.notes ?? null,
            })
            .select("id")
            .maybeSingle()

          if (connectionInsertError || !insertedConnection) {
            throw connectionInsertError ?? new Error("Failed to create family connection")
          }

          insertedFamilyConnectionIds.push(insertedConnection.id)
          familyConnectionResults.push({
            ...connection,
            status: "linked",
            relatedProfileId: resolvedProfileId,
            connectionId: insertedConnection.id,
          })
        } else {
          familyConnectionResults.push({ ...connection, status: "pending" })
        }
      }

      const ministriesInput = data.ministries ?? []
      if (ministriesInput.length > 0) {
        const uniqueNames = Array.from(new Set(ministriesInput.map((entry) => entry.ministryName.trim()))).filter(
          (name) => name.length > 0,
        )

        const ministryIdMap = new Map<string, string>()

        if (uniqueNames.length > 0) {
          const { data: existingMinistries, error: existingMinistriesError } = await supabase
            .from("ministries")
            .select("id, name")
            .in("name", uniqueNames)

          if (existingMinistriesError) {
            throw existingMinistriesError
          }

          existingMinistries?.forEach((row) => {
            ministryIdMap.set(row.name.toLowerCase(), row.id)
          })

          const missingNames = uniqueNames.filter((name) => !ministryIdMap.has(name.toLowerCase()))

          if (missingNames.length > 0) {
            const { data: insertedMinistries, error: insertMinistriesError } = await supabase
              .from("ministries")
              .insert(missingNames.map((name) => ({ name, description: null })))
              .select("id, name")

            if (insertMinistriesError) {
              throw insertMinistriesError
            }

            insertedMinistries?.forEach((row) => {
              ministryIdMap.set(row.name.toLowerCase(), row.id)
            })
          }
        }

        for (const entry of ministriesInput) {
          const ministryNameKey = entry.ministryName.trim().toLowerCase()
          const ministryId = ministryIdMap.get(ministryNameKey)

          if (!ministryId) {
            ministryResults.push({ ...entry, status: "pending" })
            continue
          }

          const { data: insertedMemberMinistry, error: memberMinistryError } = await supabase
            .from("member_ministries")
            .insert({
              member_id: profileRecord.id,
              ministry_id: ministryId,
              role: entry.role.trim() || "Member",
              start_date: entry.startDate && entry.startDate.length > 0 ? entry.startDate : null,
              end_date: entry.endDate && entry.endDate.length > 0 ? entry.endDate : null,
              is_active: entry.isActive ?? true,
              notes: entry.notes ?? null,
            })
            .select("id")
            .maybeSingle()

          if (memberMinistryError || !insertedMemberMinistry) {
            throw memberMinistryError ?? new Error("Failed to record ministry involvement")
          }

          insertedMemberMinistryIds.push(insertedMemberMinistry.id)
          ministryResults.push({
            ...entry,
            status: "linked",
            ministryId,
            memberMinistryId: insertedMemberMinistry.id,
          })
        }
      }

      const milestonesInput = data.spiritualMilestones ?? []
      for (const entry of milestonesInput) {
        if (!entry.date) {
          milestoneResults.push({ ...entry, status: "pending" })
          continue
        }

        const milestoneDate = new Date(entry.date)
        if (Number.isNaN(milestoneDate.getTime())) {
          milestoneResults.push({ ...entry, status: "pending" })
          continue
        }

        const normalizedDate = milestoneDate.toISOString().split("T")[0]
        const milestoneType = entry.type.toLowerCase()

        const { data: insertedMilestone, error: milestoneError } = await supabase
          .from("spiritual_milestones")
          .insert({
            member_id: profileRecord.id,
            milestone_type: milestoneType,
            milestone_date: normalizedDate,
            location: entry.location ?? null,
            officiant: entry.officiant ?? null,
            notes: entry.notes ?? null,
          })
          .select("id")
          .maybeSingle()

        if (milestoneError || !insertedMilestone) {
          throw milestoneError ?? new Error("Failed to record spiritual milestone")
        }

        insertedMilestoneIds.push(insertedMilestone.id)
        milestoneResults.push({
          ...entry,
          status: "linked",
          milestoneId: insertedMilestone.id,
        })
      }

      const skillsInput = data.skills ?? []
      for (const entry of skillsInput) {
        const experienceYears = entry.experienceYears ?? 0

        const { data: insertedSkill, error: skillError } = await supabase
          .from("member_skills")
          .insert({
            member_id: profileRecord.id,
            skill_name: entry.name,
            skill_category: entry.category,
            proficiency_level: entry.proficiency,
            experience_years: experienceYears,
            is_available_for_ministry: entry.available ?? true,
            notes: entry.notes ?? null,
          })
          .select("id")
          .maybeSingle()

        if (skillError || !insertedSkill) {
          throw skillError ?? new Error("Failed to record member skill")
        }

        insertedSkillIds.push(insertedSkill.id)
        skillResults.push({
          ...entry,
          status: "linked",
          memberSkillId: insertedSkill.id,
        })
      }

      extraDataPayload.submittedFamilyConnections = familyConnectionResults
      extraDataPayload.submittedMinistries = ministryResults
      extraDataPayload.submittedMilestones = milestoneResults
      extraDataPayload.submittedSkills = skillResults
    } catch (detailError) {
      if (insertedFamilyConnectionIds.length > 0) {
        await supabase.from("family_connections").delete().in("id", insertedFamilyConnectionIds)
      }

      if (insertedMemberMinistryIds.length > 0) {
        await supabase.from("member_ministries").delete().in("id", insertedMemberMinistryIds)
      }

      if (insertedMilestoneIds.length > 0) {
        await supabase.from("spiritual_milestones").delete().in("id", insertedMilestoneIds)
      }

      if (insertedSkillIds.length > 0) {
        await supabase.from("member_skills").delete().in("id", insertedSkillIds)
      }

      await supabase.from("members").delete().eq("profile_id", profileRecord.id)
      await supabase.from("profiles").delete().eq("id", profileRecord.id)

      if (uploadedPhotoPath) {
        await supabase.storage.from(profilePhotoBucket).remove([uploadedPhotoPath])
      }

      throw detailError
    }
    let submissionId: string | null = null

    if (tokenRecord) {
      try {
        const { data: submission, error: submissionError } = await supabase
          .from("member_intake_submissions")
          .insert({
            token_id: tokenRecord.id,
            first_name: data.firstName,
            last_name: data.lastName,
            email: data.email ?? null,
            phone: data.phone ?? null,
            address: data.address ?? null,
            city: data.city ?? null,
            state: data.region ?? null,
            date_of_birth: data.dateOfBirth || null,
            marital_status: data.maritalStatus ?? null,
            occupation: data.occupation ?? null,
            emergency_contact: data.emergencyContact ?? null,
            emergency_phone: data.emergencyPhone ?? null,
            household_size: data.householdSize ?? null,
            notes: data.notes ?? null,
            extra_data: extraDataPayload,
          })
          .select("id")
          .maybeSingle()

        if (submissionError || !submission) {
          console.error("[member-intake] Failed to record submission", submissionError)
          await supabase.from("members").delete().eq("profile_id", profileRecord.id)
          await supabase.from("profiles").delete().eq("id", profileRecord.id)
          return createErrorResponse(submissionError?.message || "Failed to record intake submission", 500)
        }

        submissionId = submission.id

        const { error: updateTokenError } = await supabase
          .from("member_intake_tokens")
          .update({ used_at: new Date().toISOString() })
          .eq("id", tokenRecord.id)

        if (updateTokenError) {
          console.error("[member-intake] Failed to mark token as used", updateTokenError)
          await supabase.from("member_intake_submissions").delete().eq("id", submission.id)
          await supabase.from("members").delete().eq("profile_id", profileRecord.id)
          await supabase.from("profiles").delete().eq("id", profileRecord.id)
          if (uploadedPhotoPath) {
            await supabase.storage.from(profilePhotoBucket).remove([uploadedPhotoPath])
          }
          return createErrorResponse("Failed to mark intake token as used", 500)
        }
      } catch (transactionError) {
        console.error("[member-intake] Intake submission failed", transactionError)
        if (submissionId) {
          await supabase.from("member_intake_submissions").delete().eq("id", submissionId)
        }
        await supabase.from("members").delete().eq("profile_id", profileRecord.id)
        await supabase.from("profiles").delete().eq("id", profileRecord.id)
        if (uploadedPhotoPath) {
          await supabase.storage.from(profilePhotoBucket).remove([uploadedPhotoPath])
        }
        throw transactionError
      }
    }

    return createSuccessResponse({ message: "Information submitted successfully" })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse(error.errors.map((e) => e.message).join(", "), 400)
    }
    return handleApiError(error)
  }
}
