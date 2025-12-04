"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { 
  User, 
  Calendar, 
  DollarSign, 
  Heart, 
  Settings, 
  History, 
  FileText,
  Clock,
  TrendingUp,
  Users,
  Phone,
  Mail,
  MapPin
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { PersonalInfoForm } from "@/components/member-portal/personal-info-form"
import { EventRegistration } from "@/components/member-portal/event-registration"
import { GivingHistory } from "@/components/member-portal/giving-history"
import { PrayerRequests } from "@/components/member-portal/prayer-requests"

interface MemberData {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  zip: string
  date_of_birth: string
  marital_status: string
  occupation: string
  emergency_contact: string
  emergency_phone: string
  member_number: string
  status: string
  created_at: string
  profile_photo_url: string
}

export default function MemberPortalPage() {
  const [member, setMember] = useState<MemberData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [lookupMemberNumber, setLookupMemberNumber] = useState("")
  const [lookupEmail, setLookupEmail] = useState("")
  const [lookupLoading, setLookupLoading] = useState(false)

  const supabase = createClient()
  const searchParams = useSearchParams()

  useEffect(() => {
    const memberIdParam = searchParams.get("memberId") || undefined
    const memberNumberParam = searchParams.get("memberNumber") || undefined
    const emailParam = searchParams.get("email") || undefined

    if (memberNumberParam) {
      setLookupMemberNumber(memberNumberParam)
    }
    if (emailParam) {
      setLookupEmail(emailParam)
    }

    if (memberIdParam || memberNumberParam || emailParam) {
      fetchMemberData({
        memberId: memberIdParam,
        memberNumber: memberNumberParam,
        email: emailParam,
      })
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const fetchMemberData = async (
    criteria: { memberId?: string; memberNumber?: string; email?: string },
    options: { showGlobalLoading?: boolean } = {},
  ) => {
    const { showGlobalLoading = true } = options
    if (!criteria.memberId && !criteria.memberNumber && !criteria.email) {
      setError("Provide your member number or email to view the portal.")
      setMember(null)
      if (showGlobalLoading) setLoading(false)
      return
    }

    try {
      if (showGlobalLoading) setLoading(true)
      setError(null)

      let query = supabase
        .from('members')
        .select(`
          id,
          member_number,
          status,
          created_at,
          occupation,
          marital_status,
          date_of_birth,
          emergency_contact,
          emergency_phone,
          profiles!inner(
            id,
            first_name,
            last_name,
            email,
            phone,
            address,
            city,
            state,
            zip_code,
            profile_photo_url
          )
        `)
        .limit(1)

      if (criteria.memberId) {
        query = query.eq('id', criteria.memberId)
      }
      if (criteria.memberNumber) {
        query = query.eq('member_number', criteria.memberNumber)
      }
      if (criteria.email) {
        query = query.eq('profiles.email', criteria.email)
      }

      const { data, error: memberError } = await query

      if (memberError) {
        throw memberError
      }

      const record = data?.[0]
      if (!record || !record.profiles) {
        setMember(null)
        setError("We could not find a member matching those details.")
        return
      }

      const profile = record.profiles as any

      setMember({
        id: profile.id,
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        zip: profile.zip_code || '',
        date_of_birth: record.date_of_birth || '',
        marital_status: record.marital_status || '',
        occupation: record.occupation || profile.occupation || '',
        emergency_contact: record.emergency_contact || '',
        emergency_phone: record.emergency_phone || '',
        member_number: record.member_number || '',
        status: record.status || 'active',
        created_at: record.created_at,
        profile_photo_url: profile.profile_photo_url || '',
      })
      setError(null)
    } catch (error) {
      console.error('Error fetching member data:', error)
      setMember(null)
      setError("Failed to load member data. Please verify your details and try again.")
    } finally {
      if (showGlobalLoading) setLoading(false)
    }
  }

  const handleProfileUpdate = (updatedData: Partial<MemberData>) => {
    setMember(prev => prev ? { ...prev, ...updatedData } : null)
    toast({
      title: "Profile Updated",
      description: "Your profile has been updated successfully",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading your member portal...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">Member Portal</h1>
                <p className="text-muted-foreground">Enter your details to view personalized information.</p>
              </div>
            </CardTitle>
            <CardDescription>
              You can search by member number, email address, or use a direct link sent by the administrator.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4 md:grid-cols-3"
              onSubmit={async (e) => {
                e.preventDefault()
                setLookupLoading(true)
                await fetchMemberData({
                  memberNumber: lookupMemberNumber || undefined,
                  email: lookupEmail || undefined,
                }, { showGlobalLoading: false })
                setLookupLoading(false)
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="memberNumber">Member Number</Label>
                <Input
                  id="memberNumber"
                  value={lookupMemberNumber}
                  onChange={(e) => setLookupMemberNumber(e.target.value)}
                  placeholder="e.g. MBR-1024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="memberEmail">Email Address</Label>
                <Input
                  id="memberEmail"
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={lookupLoading || (!lookupMemberNumber && !lookupEmail)} className="w-full">
                  {lookupLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                      Searching...
                    </>
                  ) : (
                    "Load Details"
                  )}
                </Button>
              </div>
              {error && (
                <div className="md:col-span-3 text-sm text-destructive">{error}</div>
              )}
            </form>
          </CardContent>
        </Card>

        {member ? (
          <>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Welcome, {member.first_name} {member.last_name}</h2>
                <p className="text-muted-foreground">Here is your personalized overview and tools.</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-sm">Member #{member.member_number || 'N/A'}</Badge>
                <Badge variant={member.status === 'active' ? 'default' : 'secondary'} className="text-sm">
                  {member.status?.charAt(0)?.toUpperCase() + member.status?.slice(1) || 'Active'}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Member Since</p>
                      <p className="text-lg font-bold">
                        {new Date(member.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <User className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Upcoming Events</p>
                      <p className="text-lg font-bold">3</p>
                    </div>
                    <Calendar className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">This Year's Giving</p>
                      <p className="text-lg font-bold">₵2,450</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Prayer Requests</p>
                      <p className="text-lg font-bold">2</p>
                    </div>
                    <Heart className="h-8 w-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="flex flex-wrap gap-2">
                <TabsTrigger value="overview" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="events" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Events
                </TabsTrigger>
                <TabsTrigger value="giving" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Giving
                </TabsTrigger>
                <TabsTrigger value="prayer" className="flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Prayer
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <div className="grid gap-6 md:grid-cols-2">
              {/* Personal Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                      <p className="font-medium">{member.first_name} {member.last_name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Member Number</p>
                      <p className="font-medium">{member.member_number || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Email</p>
                      <p className="font-medium flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        {member.email || 'Not provided'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Phone</p>
                      <p className="font-medium flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {member.phone || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  {member.address && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Address</p>
                      <p className="font-medium flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {member.address}, {member.city}, {member.state} {member.zip}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
                      <p className="font-medium">
                        {member.date_of_birth ? 
                          new Date(member.date_of_birth).toLocaleDateString() : 
                          'Not provided'
                        }
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Marital Status</p>
                      <p className="font-medium capitalize">
                        {member.marital_status || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  {member.occupation && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Occupation</p>
                      <p className="font-medium">{member.occupation}</p>
                    </div>
                  )}

                  <Button 
                    onClick={() => setActiveTab("profile")}
                    className="w-full"
                  >
                    Update Profile
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="p-2 bg-green-100 rounded-full">
                        <Calendar className="h-4 w-4 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">Attended Sunday Service</p>
                        <p className="text-xs text-muted-foreground">2 days ago</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">Made a donation</p>
                        <p className="text-xs text-muted-foreground">1 week ago</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <div className="p-2 bg-purple-100 rounded-full">
                        <Heart className="h-4 w-4 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">Submitted prayer request</p>
                        <p className="text-xs text-muted-foreground">2 weeks ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profile">
            <PersonalInfoForm 
              member={member} 
              onUpdate={handleProfileUpdate}
            />
          </TabsContent>

          <TabsContent value="events">
            <EventRegistration memberId={member.id} />
          </TabsContent>

          <TabsContent value="giving">
            <GivingHistory memberId={member.id} />
          </TabsContent>

          <TabsContent value="prayer">
            <PrayerRequests memberId={member.id} />
          </TabsContent>
        </Tabs>
          </>
        ) : (
          <Card>
            <CardContent className="p-10 text-center space-y-4">
              <div className="flex flex-col items-center gap-3">
                <Users className="h-10 w-10 text-muted-foreground" />
                <h3 className="text-xl font-semibold">No member selected yet</h3>
                <p className="text-muted-foreground max-w-xl">
                  Enter your member number or email above to load your personalized portal. If you received a direct link from the administrator, the details will appear automatically.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}