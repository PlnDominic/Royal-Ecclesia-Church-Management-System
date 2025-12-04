import { z } from "zod"

// Common validation schemas
export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
})

export const searchSchema = z.object({
  search: z.string().optional(),
  sortBy: z.string().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
})

// Member validation schemas
export const createMemberSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  middleName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().min(1, "Phone number is required"),
  alternatePhone: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: z.enum(["MALE", "FEMALE"]),
  maritalStatus: z.enum(["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"]),
  occupation: z.string().optional(),
  address: z.object({
    street: z.string().min(1, "Street address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    postalCode: z.string().min(1, "Postal code is required"),
    country: z.string().min(1, "Country is required"),
  }),
  emergencyContact: z.object({
    name: z.string().min(1, "Emergency contact name is required"),
    relationship: z.string().min(1, "Relationship is required"),
    phone: z.string().min(1, "Emergency contact phone is required"),
    email: z.string().email().optional(),
  }),
  status: z.enum(["ACTIVE", "INACTIVE", "VISITOR", "NEW_CONVERT", "TRANSFERRED", "DECEASED"]).default("ACTIVE"),
  joinDate: z.string().datetime(),
  baptismDate: z.string().datetime().optional(),
  membershipClass: z.string().datetime().optional(),
  householdId: z.string().optional(),
  skills: z.array(z.string()).default([]),
  departments: z.array(z.string()).default([]),
  notes: z.string().optional(),
})

export const updateMemberSchema = createMemberSchema.partial()

// Attendance validation schemas
export const createAttendanceSchema = z.object({
  memberId: z.string().min(1, "Member ID is required"),
  eventId: z.string().min(1, "Event ID is required"),
  attendanceDate: z.string().datetime(),
  type: z.enum(["SUNDAY_SERVICE", "MIDWEEK_SERVICE", "PRAYER_MEETING", "BIBLE_STUDY", "SPECIAL_EVENT", "CONFERENCE"]),
  status: z.enum(["PRESENT", "ABSENT", "LATE"]).default("PRESENT"),
  checkInTime: z.string().datetime().optional(),
  checkOutTime: z.string().datetime().optional(),
  notes: z.string().optional(),
})

export const bulkAttendanceSchema = z.object({
  eventId: z.string().min(1, "Event ID is required"),
  attendanceDate: z.string().datetime(),
  type: z.enum(["SUNDAY_SERVICE", "MIDWEEK_SERVICE", "PRAYER_MEETING", "BIBLE_STUDY", "SPECIAL_EVENT", "CONFERENCE"]),
  attendees: z.array(
    z.object({
      memberId: z.string().min(1, "Member ID is required"),
      status: z.enum(["PRESENT", "ABSENT", "LATE"]).default("PRESENT"),
      checkInTime: z.string().datetime().optional(),
      notes: z.string().optional(),
    }),
  ),
})

// Giving validation schemas
export const createGivingSchema = z.object({
  memberId: z.string().min(1, "Member ID is required"),
  amount: z.number().positive("Amount must be positive"),
  currency: z.string().default("GHS"),
  category: z.enum([
    "TITHE",
    "OFFERING",
    "SPECIAL_OFFERING",
    "BUILDING_FUND",
    "MISSIONS",
    "THANKSGIVING",
    "FIRST_FRUIT",
  ]),
  paymentMethod: z.enum(["CASH", "CHECK", "CARD", "TRANSFER", "MOBILE_MONEY"]),
  transactionReference: z.string().optional(),
  givingDate: z.string().datetime(),
  notes: z.string().optional(),
  isRecurring: z.boolean().default(false),
  recurringSchedule: z
    .object({
      frequency: z.enum(["weekly", "monthly", "quarterly", "yearly"]),
      dayOfWeek: z.number().min(0).max(6).optional(),
      dayOfMonth: z.number().min(1).max(31).optional(),
      endDate: z.string().datetime().optional(),
    })
    .optional(),
})

// Event validation schemas
export const createEventSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  description: z.string().optional(),
  type: z.enum(["SERVICE", "CONFERENCE", "SEMINAR", "RETREAT", "OUTREACH", "SOCIAL", "TRAINING"]),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  location: z.string().min(1, "Location is required"),
  organizerId: z.string().min(1, "Organizer ID is required"),
  maxAttendees: z.number().positive().optional(),
  registrationRequired: z.boolean().default(false),
  registrationDeadline: z.string().datetime().optional(),
  isRecurring: z.boolean().default(false),
  recurringPattern: z
    .object({
      frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
      interval: z.number().positive(),
      daysOfWeek: z.array(z.number().min(0).max(6)).optional(),
      endDate: z.string().datetime().optional(),
      occurrences: z.number().positive().optional(),
    })
    .optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]).default("DRAFT"),
})

export const updateEventSchema = createEventSchema.partial()

// Follow-up validation schemas
export const createFollowUpSchema = z.object({
  memberId: z.string().min(1, "Member ID is required"),
  type: z.enum(["NEW_MEMBER", "VISITOR", "ABSENT_MEMBER", "PRAYER_REQUEST", "COUNSELING", "DISCIPLESHIP"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  assignedTo: z.string().min(1, "Assigned user ID is required"),
  dueDate: z.string().datetime(),
  notes: z.string().min(1, "Notes are required"),
  communicationChannel: z.enum(["WHATSAPP", "SMS", "EMAIL", "PHONE_CALL", "IN_PERSON"]),
  relatedEventId: z.string().optional(),
})

export const updateFollowUpSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  completedDate: z.string().datetime().optional(),
  notes: z.string().optional(),
})

// Communication validation schemas
export const createCommunicationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  channel: z.enum(["WHATSAPP", "SMS", "EMAIL", "PHONE_CALL", "IN_PERSON"]),
  recipients: z.array(z.string()).min(1, "At least one recipient is required"),
  scheduledDate: z.string().datetime().optional(),
  templateId: z.string().optional(),
})

// User validation schemas
export const createUserSchema = z.object({
  email: z.string().email("Valid email is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  role: z.enum(["SUPER_ADMIN", "BRANCH_ADMIN", "PASTOR", "ASSISTANT_PASTOR", "DEPARTMENT_HEAD", "VOLUNTEER", "MEMBER"]),
  permissions: z.array(
    z.object({
      resource: z.string(),
      actions: z.array(z.string()),
    }),
  ),
})

export const updateUserSchema = createUserSchema.partial()
