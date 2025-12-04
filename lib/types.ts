// Core Type Definitions for KRE Church Management Platform

import type {
  UserRole,
  MemberStatus,
  AttendanceType,
  GivingCategory,
  CommunicationChannel,
  FollowUpType,
  EventType,
  DeliveryStatus,
} from "./constants"

export type {
  UserRole,
  MemberStatus,
  AttendanceType,
  GivingCategory,
  CommunicationChannel,
  FollowUpType,
  EventType,
  DeliveryStatus,
}

// Base Entity Interface
export interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
  createdBy: string
  updatedBy?: string
}

// Branch/Church Entity
export interface Branch extends BaseEntity {
  name: string
  code: string
  address: string
  city: string
  state: string
  country: string
  phone: string
  email: string
  website?: string
  pastorId: string
  isActive: boolean
  settings: BranchSettings
}

export interface BranchSettings {
  timezone: string
  currency: string
  language: string
  serviceSchedule: ServiceSchedule[]
  features: FeatureFlags
}

export interface ServiceSchedule {
  day: string
  time: string
  type: AttendanceType
  isActive: boolean
}

export interface FeatureFlags {
  enableWhatsApp: boolean
  enableSMS: boolean
  enableOnlineGiving: boolean
  enableQRAttendance: boolean
  enableMemberPortal: boolean
}

// User Entity
export interface User extends BaseEntity {
  email: string
  firstName: string
  lastName: string
  phone?: string
  role: UserRole
  branchId: string
  isActive: boolean
  lastLoginAt?: Date
  permissions: Permission[]
}

export interface Permission {
  resource: string
  actions: string[]
}

// Member Entity
export interface Member extends BaseEntity {
  memberNumber: string
  firstName: string
  lastName: string
  middleName?: string
  email?: string
  phone: string
  alternatePhone?: string
  dateOfBirth?: Date
  gender: "male" | "female"
  maritalStatus: "single" | "married" | "divorced" | "widowed"
  address: Address
  emergencyContact: EmergencyContact
  status: MemberStatus
  joinDate: Date
  baptismDate?: Date
  membershipClass?: Date
  branchId: string
  householdId?: string
  profilePhoto?: string
  profilePhotoUrl?: string
  profilePhotoAlt?: string
  occupation?: string
  skills: string[]
  departments: string[]
  notes?: string
  // Enhanced profile fields
  familyConnections?: FamilyConnection[]
  ministries?: MemberMinistry[]
  spiritualMilestones?: SpiritualMilestone[]
  memberSkills?: MemberSkill[]
}

// Family Connection Entity
export interface FamilyConnection extends BaseEntity {
  memberId: string
  relatedMemberId: string
  relationshipType: "spouse" | "parent" | "child" | "sibling" | "guardian" | "other"
  notes?: string
  relatedMember?: Member
}

// Ministry Entity
export interface Ministry extends BaseEntity {
  name: string
  description?: string
  leaderId?: string
  isActive: boolean
  leader?: Member
}

// Member Ministry Involvement Entity
export interface MemberMinistry extends BaseEntity {
  memberId: string
  ministryId: string
  role: string
  startDate?: Date
  endDate?: Date
  isActive: boolean
  notes?: string
  ministry?: Ministry
}

// Spiritual Milestone Entity
export interface SpiritualMilestone extends BaseEntity {
  memberId: string
  milestoneType: "baptism" | "membership" | "confirmation" | "marriage" | "ordination" | "other"
  milestoneDate: Date
  location?: string
  officiant?: string
  notes?: string
}

// Member Skill Entity
export interface MemberSkill extends BaseEntity {
  memberId: string
  skillName: string
  skillCategory: "music" | "teaching" | "administration" | "hospitality" | "technical" | "outreach" | "children" | "youth" | "seniors" | "other"
  proficiencyLevel: "beginner" | "intermediate" | "advanced" | "expert"
  experienceYears: number
  isAvailableForMinistry: boolean
  notes?: string
}

export interface Address {
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface EmergencyContact {
  name: string
  relationship: string
  phone: string
  email?: string
}

// Household Entity
export interface Household extends BaseEntity {
  name: string
  headOfHouseholdId: string
  address: Address
  branchId: string
  members: string[] // Member IDs
}

// Attendance Entity
export interface Attendance extends BaseEntity {
  memberId: string
  eventId: string
  attendanceDate: Date
  type: AttendanceType
  status: "present" | "absent" | "late"
  checkInTime?: Date
  checkOutTime?: Date
  branchId: string
  notes?: string
}

// Giving Entity
export interface Giving extends BaseEntity {
  memberId: string
  amount: number
  currency: string
  category: GivingCategory
  paymentMethod: "cash" | "check" | "card" | "transfer" | "mobile_money"
  transactionReference?: string
  givingDate: Date
  branchId: string
  notes?: string
  isRecurring: boolean
  recurringSchedule?: RecurringSchedule
}

export interface RecurringSchedule {
  frequency: "weekly" | "monthly" | "quarterly" | "yearly"
  dayOfWeek?: number
  dayOfMonth?: number
  endDate?: Date
}

// Event Entity
export interface Event extends BaseEntity {
  title: string
  description?: string
  type: EventType
  startDate: Date
  endDate: Date
  location: string
  branchId: string
  organizerId: string
  maxAttendees?: number
  registrationRequired: boolean
  registrationDeadline?: Date
  isRecurring: boolean
  recurringPattern?: RecurringPattern
  status: "draft" | "published" | "cancelled" | "completed"
}

export interface RecurringPattern {
  frequency: "daily" | "weekly" | "monthly" | "yearly"
  interval: number
  daysOfWeek?: number[]
  endDate?: Date
  occurrences?: number
}

// Follow-up Entity
export interface FollowUp extends BaseEntity {
  memberId: string
  type: FollowUpType
  priority: "low" | "medium" | "high" | "urgent"
  status: "pending" | "in_progress" | "completed" | "cancelled"
  assignedTo: string
  dueDate: Date
  completedDate?: Date
  notes: string
  communicationChannel: CommunicationChannel
  branchId: string
  relatedEventId?: string
}

// Communication Entity
export interface Communication extends BaseEntity {
  title: string
  message: string
  channel: CommunicationChannel
  recipients: CommunicationRecipient[]
  scheduledDate?: Date
  sentDate?: Date
  status: "draft" | "scheduled" | "sent" | "failed"
  branchId: string
  createdBy: string
  templateId?: string
}

export interface CommunicationRecipient {
  memberId: string
  status: "pending" | "sent" | "delivered" | "read" | "failed"
  sentAt?: Date
  deliveredAt?: Date
  readAt?: Date
  errorMessage?: string
}

// Dashboard Analytics Types
export interface DashboardStats {
  totalMembers: number
  activeMembers: number
  newMembersThisMonth: number
  averageAttendance: number
  totalGivingThisMonth: number
  pendingFollowUps: number
  upcomingEvents: number
}

export interface AttendanceAnalytics {
  period: string
  totalAttendance: number
  averageAttendance: number
  growthRate: number
  attendanceByService: AttendanceByService[]
  attendanceTrend: AttendanceTrendData[]
}

export interface AttendanceByService {
  serviceType: AttendanceType
  count: number
  percentage: number
}

export interface AttendanceTrendData {
  date: string
  count: number
  serviceType: AttendanceType
}

export interface GivingAnalytics {
  period: string
  totalAmount: number
  averageGiving: number
  growthRate: number
  givingByCategory: GivingByCategory[]
  givingTrend: GivingTrendData[]
}

export interface GivingByCategory {
  category: GivingCategory
  amount: number
  percentage: number
}

export interface GivingTrendData {
  date: string
  amount: number
  category: GivingCategory
}
