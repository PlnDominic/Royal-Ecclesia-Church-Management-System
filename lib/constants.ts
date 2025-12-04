// Application Constants for KRE Church Management Platform

export const APP_CONFIG = {
  name: "Kadosh Royal Ecclesia",
  shortName: "KRE",
  description: "Comprehensive Church Management Platform",
  version: "1.0.0",
  author: "KRE Development Team",
} as const

// User Roles and Permissions
export const USER_ROLES = {
  SUPER_ADMIN: "super_admin",
  BRANCH_ADMIN: "branch_admin",
  PASTOR: "pastor",
  ASSISTANT_PASTOR: "assistant_pastor",
  DEPARTMENT_HEAD: "department_head",
  VOLUNTEER: "volunteer",
  MEMBER: "member",
} as const

// Member Status Types
export const MEMBER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  VISITOR: "visitor",
  NEW_CONVERT: "new_convert",
  TRANSFERRED: "transferred",
  DECEASED: "deceased",
} as const

// Attendance Types
export const ATTENDANCE_TYPES = {
  SUNDAY_SERVICE: "sunday_service",
  MIDWEEK_SERVICE: "midweek_service",
  PRAYER_MEETING: "prayer_meeting",
  BIBLE_STUDY: "bible_study",
  SPECIAL_EVENT: "special_event",
  CONFERENCE: "conference",
} as const

// Giving Categories
export const GIVING_CATEGORIES = {
  TITHE: "tithe",
  OFFERING: "offering",
  SPECIAL_OFFERING: "special_offering",
  BUILDING_FUND: "building_fund",
  MISSIONS: "missions",
  THANKSGIVING: "thanksgiving",
  FIRST_FRUIT: "first_fruit",
} as const

// Communication Channels
export const COMMUNICATION_CHANNELS = {
  WHATSAPP: "whatsapp",
  SMS: "sms",
  EMAIL: "email",
  PHONE_CALL: "phone_call",
  IN_PERSON: "in_person",
} as const

// Follow-up Types
export const FOLLOW_UP_TYPES = {
  NEW_MEMBER: "new_member",
  VISITOR: "visitor",
  ABSENT_MEMBER: "absent_member",
  PRAYER_REQUEST: "prayer_request",
  COUNSELING: "counseling",
  DISCIPLESHIP: "discipleship",
} as const

// Event Types
export const EVENT_TYPES = {
  SERVICE: "service",
  CONFERENCE: "conference",
  SEMINAR: "seminar",
  RETREAT: "retreat",
  OUTREACH: "outreach",
  SOCIAL: "social",
  TRAINING: "training",
} as const

// DeliveryStatus enum for communication tracking
export const DELIVERY_STATUS = {
  PENDING: "pending",
  SENT: "sent",
  DELIVERED: "delivered",
  READ: "read",
  FAILED: "failed",
} as const

// PascalCase aliases for enum-like runtime objects
// These provide ergonomic imports like `DeliveryStatus.SENT`
export const CommunicationChannel = COMMUNICATION_CHANNELS
export const DeliveryStatus = DELIVERY_STATUS

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]
export type MemberStatus = (typeof MEMBER_STATUS)[keyof typeof MEMBER_STATUS]
export type AttendanceType = (typeof ATTENDANCE_TYPES)[keyof typeof ATTENDANCE_TYPES]
export type GivingCategory = (typeof GIVING_CATEGORIES)[keyof typeof GIVING_CATEGORIES]
export type CommunicationChannel = (typeof COMMUNICATION_CHANNELS)[keyof typeof COMMUNICATION_CHANNELS]
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[keyof typeof FOLLOW_UP_TYPES]
export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES]
export type DeliveryStatus = (typeof DELIVERY_STATUS)[keyof typeof DELIVERY_STATUS]
