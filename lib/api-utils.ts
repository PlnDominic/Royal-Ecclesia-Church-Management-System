import { type NextRequest, NextResponse } from "next/server"
import { ZodError, type ZodSchema } from "zod"

// Standard API response interface
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Create standardized API responses
export function createSuccessResponse<T>(data: T, message?: string): NextResponse<ApiResponse<T>> {
  return NextResponse.json({
    success: true,
    data,
    message,
  })
}

export function createErrorResponse(error: string, status = 400): NextResponse<ApiResponse> {
  return NextResponse.json(
    {
      success: false,
      error,
    },
    { status },
  )
}

export function createPaginatedResponse<T>(
  data: T[],
  pagination: { page: number; limit: number; total: number },
): NextResponse<ApiResponse<T[]>> {
  return NextResponse.json({
    success: true,
    data,
    pagination: {
      ...pagination,
      totalPages: Math.ceil(pagination.total / pagination.limit),
    },
  })
}

// Simplified middleware for API routes (no auth required)
export async function withAuth(handler: (req: NextRequest, session: any) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    // Mock session for compatibility
    const session = { user: { id: "admin", role: "ADMIN", branchId: "main" } }
    return handler(req, session)
  }
}

// Simplified permission middleware
export function withPermission(resource: string, action: string) {
  return (handler: (req: NextRequest, session: any) => Promise<NextResponse>) => {
    return withAuth(handler)
  }
}

// Request validation middleware
export function withValidation<T>(schema: ZodSchema<T>) {
  return (handler: (req: NextRequest, session: any, validatedData: T) => Promise<NextResponse>) => {
    return withAuth(async (req: NextRequest, session: any) => {
      try {
        const body = await req.json()
        const validatedData = schema.parse(body)
        return handler(req, session, validatedData)
      } catch (error) {
        if (error instanceof ZodError) {
          return createErrorResponse(`Validation error: ${error.errors.map((e) => e.message).join(", ")}`, 400)
        }
        return createErrorResponse("Invalid request data", 400)
      }
    })
  }
}

// Pagination helper
export function getPaginationParams(searchParams: URLSearchParams) {
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1"))
  const limit = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("limit") || "10")))
  const skip = (page - 1) * limit

  return { page, limit, skip }
}

// Search and filter helper
export function getSearchParams(searchParams: URLSearchParams) {
  const search = searchParams.get("search") || ""
  const sortBy = searchParams.get("sortBy") || "createdAt"
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc"

  return { search, sortBy, sortOrder }
}

// Error handler wrapper
export function handleApiError(error: unknown): NextResponse<ApiResponse> {
  console.error("API Error:", error)

  if (error instanceof Error) {
    // Handle specific error types
    if (error.message.includes("Authentication required")) {
      return createErrorResponse("Authentication required", 401)
    }
    if (error.message.includes("Permission denied") || error.message.includes("Insufficient permissions")) {
      return createErrorResponse(error.message, 403)
    }
    if (error.message.includes("not found")) {
      return createErrorResponse(error.message, 404)
    }

    return createErrorResponse(error.message, 400)
  }

  return createErrorResponse("Internal server error", 500)
}

// Branch context helper - simplified for no auth
export function getBranchContext(session: any) {
  return {
    branchId: "main",
    userId: "admin",
    userRole: "ADMIN",
  }
}
