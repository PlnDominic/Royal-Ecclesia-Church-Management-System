"use client"

import { use } from "react"
import { useMemberPortal } from "@/lib/hooks/use-member-portal"

export default function MemberPortalByIdPage(props: { params: { id: string } }) {
  const { id } = props.params
  const {
    memberProfile,
    attendanceRecords,
    givingRecords,
    eventRegistrations,
    prayerRequests,
    loading,
    error,
  } = useMemberPortal(id)

  if (loading) return <div className="p-6">Loading member portal...</div>
  if (error) return <div className="p-6 text-red-500">{error}</div>
  if (!memberProfile) return <div className="p-6 text-muted-foreground">No member profile found</div>

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Member Portal - {memberProfile.firstName} {memberProfile.lastName}</h1>
      <div className="text-sm text-muted-foreground">Member #{memberProfile.memberNumber}</div>
      {/* Minimal render to confirm hook works. The full UI can be shared with the main portal page. */}
      <div>
        <div className="font-medium">Attendance: {attendanceRecords.length}</div>
        <div className="font-medium">Giving records: {givingRecords.length}</div>
        <div className="font-medium">Upcoming events: {eventRegistrations.length}</div>
        <div className="font-medium">Prayer requests: {prayerRequests.length}</div>
      </div>
    </div>
  )
}


























