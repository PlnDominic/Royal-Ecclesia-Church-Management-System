import type { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  createSuccessResponse,
  createPaginatedResponse,
  handleApiError,
  withPermission,
  getPaginationParams,
  getSearchParams,
  getBranchContext,
} from "@/lib/api-utils"
import { createMemberSchema } from "@/lib/validations"

// GET /api/members - List members with pagination and search
export const GET = withPermission(
  "members",
  "read",
)(async (req: NextRequest, session: any) => {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const { search, sortBy, sortOrder } = getSearchParams(searchParams)
    const { branchId } = getBranchContext(session)

    // Build search conditions
    const where: any = { branchId }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
        { memberNumber: { contains: search, mode: "insensitive" } },
      ]
    }

    // Filter by status if provided
    const status = searchParams.get("status")
    if (status) {
      where.status = status
    }

    // Get total count for pagination
    const total = await prisma.member.count({ where })

    // Get members with pagination
    const members = await prisma.member.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        household: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return createPaginatedResponse(members, { page, limit, total })
  } catch (error) {
    return handleApiError(error)
  }
})

// POST /api/members - Create new member
export const POST = withPermission(
  "members",
  "create",
)(async (req: NextRequest, session: any) => {
  try {
    const body = await req.json()
    const validatedData = createMemberSchema.parse(body)
    const { branchId, userId } = getBranchContext(session)

    // Generate member number
    const memberCount = await prisma.member.count({ where: { branchId } })
    const memberNumber = `KRE-${String(memberCount + 1).padStart(3, "0")}`

    const member = await prisma.member.create({
      data: {
        ...validatedData,
        memberNumber,
        branchId,
        createdBy: userId,
        dateOfBirth: validatedData.dateOfBirth ? new Date(validatedData.dateOfBirth) : null,
        joinDate: new Date(validatedData.joinDate),
        baptismDate: validatedData.baptismDate ? new Date(validatedData.baptismDate) : null,
        membershipClass: validatedData.membershipClass ? new Date(validatedData.membershipClass) : null,
      },
      include: {
        household: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return createSuccessResponse(member, "Member created successfully")
  } catch (error) {
    return handleApiError(error)
  }
})
