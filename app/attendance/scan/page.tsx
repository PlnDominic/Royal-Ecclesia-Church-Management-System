"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type RoleType = "member" | "visitor"

function normalizeServiceType(value?: string | null, serviceName?: string | null): string {
  const v = (value || "").toUpperCase()
  const allowed = [
    "SUNDAY_SERVICE",
    "WEDNESDAY_PRAYER",
    "FRIDAY_YOUTH",
    "SPECIAL_EVENT",
    "SUNDAY_MORNING",
    "SUNDAY_EVENING",
    "BIBLE_STUDY",
  ]
  if (allowed.includes(v)) return v
  
  // If no service type provided, try to infer from service name
  if (serviceName) {
    const name = serviceName.toLowerCase()
    if (name.includes("sunday morning")) return "SUNDAY_MORNING"
    if (name.includes("sunday evening")) return "SUNDAY_EVENING"
    if (name.includes("sunday")) return "SUNDAY_SERVICE"
    if (name.includes("wednesday")) return "WEDNESDAY_PRAYER"
    if (name.includes("bible study")) return "BIBLE_STUDY"
    if (name.includes("youth")) return "FRIDAY_YOUTH"
  }
  
  return "SPECIAL_EVENT"
}

export default function AttendanceScanPage() {
  const searchParams = useSearchParams()
  const serviceName = searchParams.get("serviceName") || "Service"
  const serviceType = normalizeServiceType(searchParams.get("serviceType") || searchParams.get("serviceId"), serviceName)
  const serviceDate = useMemo(() => {
    const d = searchParams.get("date")
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d
    return new Date().toISOString().slice(0, 10)
  }, [searchParams])

  const [role, setRole] = useState<RoleType>("member")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [stateRegion, setStateRegion] = useState("")
  const [zipCode, setZipCode] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showSummary, setShowSummary] = useState(false)
  const [summary, setSummary] = useState<{
    role: RoleType
    firstName: string
    lastName: string
    email?: string | null
    phone?: string | null
    address?: string | null
    city?: string | null
    state?: string | null
    zip?: string | null
    serviceDate: string
    serviceType: string
  } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setSuccess(null)

    try {
      const basicValid = firstName.trim() && lastName.trim()
      if (!basicValid) throw new Error("Please provide at least first and last name.")

      if (role === "member") {
        // Try to resolve existing member via profiles -> members
        let profileId: string | null = null
        if (email || phone) {
          const query = supabase
            .from("profiles")
            .select("id")
            .limit(1)
          const { data: profileRow, error: profileErr } = email
            ? await query.eq("email", email).maybeSingle()
            : await query.eq("phone", phone).maybeSingle()
          if (profileErr) throw profileErr
          if (profileRow?.id) {
            profileId = profileRow.id
          }
        }

        if (profileId) {
          const { error: insErr } = await supabase.from("attendance").insert({
            user_id: profileId,
            service_date: serviceDate,
            service_type: serviceType,
            status: "PRESENT",
          })
          if (insErr) throw insErr
          setSuccess("Attendance recorded successfully for member.")
          setSummary({
            role: "member",
            firstName,
            lastName,
            email: email || null,
            phone: phone || null,
            serviceDate,
            serviceType,
          })
          setShowSummary(true)
        } else {
          // Fallback to visitor flow if we can't find member
          const { data: vis, error: vErr } = await supabase
            .from("visitors")
            .insert({
              first_name: firstName,
              last_name: lastName,
              email: email || null,
              phone: phone || null,
              address: address || null,
              city: city || null,
              state: stateRegion || null,
              zip_code: zipCode || null,
              visit_date: serviceDate,
              service_type: serviceType,
              status: "RETURNING",
            })
            .select("id")
            .single()
          if (vErr) throw vErr
          const { error: aErr } = await supabase.from("attendance").insert({
            visitor_id: vis.id,
            service_date: serviceDate,
            service_type: serviceType,
            status: "PRESENT",
          })
          if (aErr) throw aErr
          setSuccess("Attendance recorded successfully.")
          setSummary({
            role: "visitor",
            firstName,
            lastName,
            email: email || null,
            phone: phone || null,
            address: address || null,
            city: city || null,
            state: stateRegion || null,
            zip: zipCode || null,
            serviceDate,
            serviceType,
          })
          setShowSummary(true)
        }
        } else {
          // Visitor flow
          const { data: vis, error: vErr } = await supabase
          .from("visitors")
          .insert({
            first_name: firstName,
            last_name: lastName,
            email: email || null,
            phone: phone || null,
            address: address || null,
            city: city || null,
            state: stateRegion || null,
            zip_code: zipCode || null,
            visit_date: serviceDate,
            service_type: serviceType,
            status: "NEW",
          })
          .select("id")
          .single()
        if (vErr) throw vErr
        const { error: aErr } = await supabase.from("attendance").insert({
          visitor_id: vis.id,
          service_date: serviceDate,
          service_type: serviceType,
          status: "PRESENT",
        })
        if (aErr) throw aErr
        setSuccess("Thank you! Attendance recorded.")
        setSummary({
          role: "visitor",
          firstName,
          lastName,
          email: email || null,
          phone: phone || null,
          address: address || null,
          city: city || null,
          state: stateRegion || null,
          zip: zipCode || null,
          serviceDate,
          serviceType,
        })
        setShowSummary(true)
      }
    } catch (e: any) {
      setError(e?.message || "Failed to record attendance")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[100svh] bg-gradient-to-br from-primary/10 via-background to-muted/40">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <div className="mb-6 sm:mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-primary" />
            Live Check-in
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">Service Check-in</h1>
          <p className="mt-1 text-muted-foreground">
            {serviceName} • {serviceDate}
          </p>
        </div>

        <Card className="backdrop-blur supports-[backdrop-filter]:bg-background/80 shadow-lg border-muted">
          <CardHeader className="border-b">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-xl">Tell us about yourself</CardTitle>
                <CardDescription>We’ll use this to record your attendance</CardDescription>
              </div>
              <div className="flex rounded-lg border bg-muted/40 p-1 w-full sm:w-auto">
                <Button
                  type="button"
                  variant={role === "member" ? "default" : "ghost"}
                  className="w-1/2 sm:w-auto"
                  onClick={() => setRole("member")}
                >
                  Member
                </Button>
                <Button
                  type="button"
                  variant={role === "visitor" ? "default" : "ghost"}
                  className="w-1/2 sm:w-auto"
                  onClick={() => setRole("visitor")}
                >
                  Visitor
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1 block">First name</Label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required placeholder="First name" />
                </div>
                <div>
                  <Label className="mb-1 block">Last name</Label>
                  <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required placeholder="Last Name" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="mb-1 block">Email (optional)</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" />
                </div>
                <div>
                  <Label className="mb-1 block">Phone (optional)</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+…" />
                </div>
              </div>

              {role === "visitor" && (
                <div className="space-y-4">
                  <div>
                    <Label className="mb-1 block">Address</Label>
                    <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <Label className="mb-1 block">City</Label>
                      <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Accra" />
                    </div>
                    <div>
                      <Label className="mb-1 block">State/Region</Label>
                      <Input value={stateRegion} onChange={(e) => setStateRegion(e.target.value)} placeholder="Greater Accra" />
                    </div>
                    <div>
                      <Label className="mb-1 block">ZIP/Postal Code</Label>
                      <Input value={zipCode} onChange={(e) => setZipCode(e.target.value)} placeholder="00233" />
                    </div>
                  </div>
                </div>
              )}

              {error ? (
                <div className="text-red-600 text-sm">{error}</div>
              ) : null}
              {success ? (
                <div className="text-green-700 text-sm">{success}</div>
              ) : null}

              <Button type="submit" disabled={submitting} className="w-full h-11 text-base">
                {submitting ? "Recording..." : "Mark Attendance"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Dialog open={showSummary} onOpenChange={setShowSummary}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Check-in confirmed</DialogTitle>
              <DialogDescription>Here is a quick summary of your check-in details.</DialogDescription>
            </DialogHeader>
            {summary && (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Role</span><span className="font-medium capitalize">{summary.role}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{summary.firstName} {summary.lastName}</span></div>
                {summary.email ? (
                  <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span className="font-medium">{summary.email}</span></div>
                ) : null}
                {summary.phone ? (
                  <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium">{summary.phone}</span></div>
                ) : null}
                {summary.role === 'visitor' ? (
                  <div className="space-y-1 pt-2">
                    <div className="flex justify-between"><span className="text-muted-foreground">Address</span><span className="font-medium">{summary.address || '-'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">City</span><span className="font-medium">{summary.city || '-'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">State/Region</span><span className="font-medium">{summary.state || '-'}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">ZIP</span><span className="font-medium">{summary.zip || '-'}</span></div>
                  </div>
                ) : null}
                <div className="flex justify-between pt-2"><span className="text-muted-foreground">Service</span><span className="font-medium">{serviceName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="font-medium">{summary.serviceDate}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Type</span><span className="font-medium">{summary.serviceType}</span></div>
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setShowSummary(false)}>Done</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}


