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
import { createAttendanceSchema, bulkAttendanceSchema } from "@/lib/validations"

// GET /api/attendance - List attendance records
export const GET = withPermission(
  "attendance",
  "read",
)(async (req: NextRequest, session: any) => {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const { sortBy, sortOrder } = getSearchParams(searchParams)
    const { branchId } = getBranchContext(session)

    // Build where conditions
    const where: any = { branchId }

    // Filter by date range
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    if (startDate && endDate) {
      where.attendanceDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    // Filter by event
    const eventId = searchParams.get("eventId")
    if (eventId) {
      where.eventId = eventId
    }

    // Filter by attendance type
    const type = searchParams.get("type")
    if (type) {
      where.type = type
    }

    const total = await prisma.attendance.count({ where })

    const attendances = await prisma.attendance.findMany({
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
        event: {
          select: {
            id: true,
            title: true,
            type: true,
          },
        },
      },
    })

    return createPaginatedResponse(attendances, { page, limit, total })
  } catch (error) {
    return handleApiError(error)
  }
})

// POST /api/attendance - Create attendance record or bulk attendance
export const POST = withPermission(
  "attendance",
  "create",
)(async (req: NextRequest, session: any) => {
  try {
    const body = await req.json()
    const { branchId, userId } = getBranchContext(session)

    // Check if this is bulk attendance
    if (body.attendees && Array.isArray(body.attendees)) {
      const validatedData = bulkAttendanceSchema.parse(body)

      const attendanceRecords = validatedData.attendees.map((attendee) => ({
        memberId: attendee.memberId,
        eventId: validatedData.eventId,
        attendanceDate: new Date(validatedData.attendanceDate),
        type: validatedData.type,
        status: attendee.status,
        checkInTime: attendee.checkInTime ? new Date(attendee.checkInTime) : null,
        notes: attendee.notes,
        branchId,
        createdBy: userId,
      }))

      const result = await prisma.attendance.createMany({
        data: attendanceRecords,
        skipDuplicates: true,
      })

      return createSuccessResponse(result, `${result.count} attendance records created`)
    } else {
      // Single attendance record
      const validatedData = createAttendanceSchema.parse(body)

      const attendance = await prisma.attendance.create({
        data: {
          ...validatedData,
          attendanceDate: new Date(validatedData.attendanceDate),
          checkInTime: validatedData.checkInTime ? new Date(validatedData.checkInTime) : null,
          checkOutTime: validatedData.checkOutTime ? new Date(validatedData.checkOutTime) : null,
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
          event: {
            select: {
              id: true,
              title: true,
              type: true,
            },
          },
        },
      })

      return createSuccessResponse(attendance, "Attendance recorded successfully")
    }
  } catch (error) {
    return handleApiError(error)
  }
})
