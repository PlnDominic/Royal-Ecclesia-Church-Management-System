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
import { createGivingSchema } from "@/lib/validations"

// GET /api/giving - List giving records
export const GET = withPermission(
  "giving",
  "read",
)(async (req: NextRequest, session: any) => {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const { sortBy, sortOrder } = getSearchParams(searchParams)
    const { branchId } = getBranchContext(session)

    const where: any = { branchId }

    // Filter by date range
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    if (startDate && endDate) {
      where.givingDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    // Filter by category
    const category = searchParams.get("category")
    if (category) {
      where.category = category
    }

    // Filter by member
    const memberId = searchParams.get("memberId")
    if (memberId) {
      where.memberId = memberId
    }

    const total = await prisma.giving.count({ where })

    const givings = await prisma.giving.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            memberNumber: true,
          },
        },
      },
    })

    return createPaginatedResponse(givings, { page, limit, total })
  } catch (error) {
    return handleApiError(error)
  }
})

// POST /api/giving - Create giving record
export const POST = withPermission(
  "giving",
  "create",
)(async (req: NextRequest, session: any) => {
  try {
    const body = await req.json()
    const validatedData = createGivingSchema.parse(body)
    const { branchId, userId } = getBranchContext(session)

    const giving = await prisma.giving.create({
      data: {
        ...validatedData,
        givingDate: new Date(validatedData.givingDate),
        branchId,
        createdBy: userId,
      },
      include: {
        member: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            memberNumber: true,
          },
        },
      },
    })

    return createSuccessResponse(giving, "Giving record created successfully")
  } catch (error) {
    return handleApiError(error)
  }
})
