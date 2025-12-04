"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, ArrowLeft, Edit, Phone, Mail, MapPin, Calendar, Users, Church, Star, Briefcase } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"
import { ProfilePhotoUpload } from "@/components/ui/profile-photo-upload"
import { FamilyConnections } from "@/components/members/family-connections"
import { MinistryInvolvement } from "@/components/members/ministry-involvement"
import { SpiritualMilestones } from "@/components/members/spiritual-milestones"
import { SkillsTalents } from "@/components/members/skills-talents"
import type { Member, FamilyConnection, MemberMinistry, SpiritualMilestone, MemberSkill } from "@/lib/types"
import Link from "next/link"

function generateMemberNumber(id: string): string {
  const shortId = id.replace(/-/g, '').substring(0, 8).toUpperCase()
  return `KRE${shortId}`
}

export default function MemberDetailPage() {
  const params = useParams()
  const memberId = params.id as string
  
  const [member, setMember] = useState<Member | null>(null)
  const [familyConnections, setFamilyConnections] = useState<FamilyConnection[]>([])
  const [ministries, setMinistries] = useState<MemberMinistry[]>([])
  const [milestones, setMilestones] = useState<SpiritualMilestone[]>([])
  const [skills, setSkills] = useState<MemberSkill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    if (memberId) {
      fetchMemberDetails()
    }
  }, [memberId])

  const fetchMemberDetails = async () => {
    try {
      setLoading(true)
      
      // Fetch member profile
      const { data: memberData, error: memberError } = await supabase
        .from('profiles')
        .select(`
          *,
          members (
            id,
            membership_date,
            marital_status,
            emergency_contact,
            emergency_phone
          )
        `)
        .eq('id', memberId)
        .single()

      if (memberError) throw memberError

      // Fetch family connections
      const { data: familyData, error: familyError } = await supabase
        .from('family_connections')
        .select(`
          *,
          relatedMember:profiles!family_connections_related_member_id_fkey(
            id,
            first_name,
            last_name,
            email
          )
        `)
        .eq('member_id', memberId)

      if (familyError) throw familyError

      // Fetch ministry involvements
      const { data: ministryData, error: ministryError } = await supabase
        .from('member_ministries')
        .select(`
          *,
          ministry:ministries!member_ministries_ministry_id_fkey(
            id,
            name,
            description
          )
        `)
        .eq('member_id', memberId)

      if (ministryError) throw ministryError

      // Fetch spiritual milestones
      const { data: milestoneData, error: milestoneError } = await supabase
        .from('spiritual_milestones')
        .select('*')
        .eq('member_id', memberId)

      if (milestoneError) throw milestoneError

      // Fetch skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('member_skills')
        .select('*')
        .eq('member_id', memberId)

      if (skillsError) throw skillsError

      setMember(memberData)
      setFamilyConnections(familyData || [])
      setMinistries(ministryData || [])
      setMilestones(milestoneData || [])
      setSkills(skillsData || [])

    } catch (error) {
      console.error('Error fetching member details:', error)
      setError('Failed to load member details')
      toast({
        title: "Error",
        description: "Failed to load member details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoUpdate = async (photoUrl: string, photoAlt: string) => {
    if (!member) return

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          profile_photo_url: photoUrl,
          profile_photo_alt: photoAlt,
          updated_at: new Date().toISOString()
        })
        .eq('id', memberId)

      if (error) throw error

      setMember(prev => prev ? {
        ...prev,
        profilePhotoUrl: photoUrl,
        profilePhotoAlt: photoAlt
      } : null)

    } catch (error) {
      console.error('Error updating photo:', error)
      toast({
        title: "Error",
        description: "Failed to update profile photo",
        variant: "destructive",
      })
    }
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status: string) => {
    const statusMap = {
      'active': { label: 'Active', variant: 'default' as const },
      'inactive': { label: 'Inactive', variant: 'secondary' as const },
      'pending': { label: 'Pending', variant: 'outline' as const },
      'suspended': { label: 'Suspended', variant: 'destructive' as const }
    }
    
    const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, variant: 'outline' as const }
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading member details...</span>
      </div>
    )
  }

  if (error || !member) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Member Not Found</h2>
          <p className="text-muted-foreground mb-4">{error || "The requested member could not be found."}</p>
          <Link href="/members">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Members
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const memberName = `${member.first_name} ${member.last_name}`

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/members">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Members
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{memberName}</h1>
            <p className="text-muted-foreground">Member #{generateMemberNumber(member.members?.[0]?.id || member.id)}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(member.status || 'active')}
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>
      </div>

      {/* Profile Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Photo */}
        <div className="lg:col-span-1">
          <ProfilePhotoUpload
            currentPhotoUrl={member.profile_photo_url || undefined}
            currentPhotoAlt={member.profile_photo_alt || undefined}
            memberName={memberName}
            onPhotoUpdate={handlePhotoUpdate}
          />
        </div>

        {/* Basic Information */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Email</span>
                  </div>
                  <p className="text-sm">{member.email || 'Not provided'}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Phone</span>
                  </div>
                  <p className="text-sm">{member.phone || 'Not provided'}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Date of Birth</span>
                  </div>
                  <p className="text-sm">{member.date_of_birth ? formatDate(member.date_of_birth) : 'Not provided'}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Marital Status</span>
                  </div>
                  <p className="text-sm capitalize">{(member.members?.[0]?.marital_status || 'Not provided').toLowerCase()}</p>
                </div>
              </div>
              
              {member.address && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Address</span>
                  </div>
                  <p className="text-sm">{member.address}</p>
                </div>
              )}
              
              {member.occupation && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Occupation</span>
                  </div>
                  <p className="text-sm">{member.occupation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Detailed Profile Tabs */}
      <Tabs defaultValue="family" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="family" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Family
          </TabsTrigger>
          <TabsTrigger value="ministries" className="flex items-center gap-2">
            <Church className="h-4 w-4" />
            Ministries
          </TabsTrigger>
          <TabsTrigger value="milestones" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Milestones
          </TabsTrigger>
          <TabsTrigger value="skills" className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" />
            Skills
          </TabsTrigger>
        </TabsList>

        <TabsContent value="family">
          <FamilyConnections
            memberId={memberId}
            memberName={memberName}
            connections={familyConnections}
            onConnectionsUpdate={setFamilyConnections}
          />
        </TabsContent>

        <TabsContent value="ministries">
          <MinistryInvolvement
            memberId={memberId}
            memberName={memberName}
            involvements={ministries}
            onInvolvementsUpdate={setMinistries}
          />
        </TabsContent>

        <TabsContent value="milestones">
          <SpiritualMilestones
            memberId={memberId}
            memberName={memberName}
            milestones={milestones}
            onMilestonesUpdate={setMilestones}
          />
        </TabsContent>

        <TabsContent value="skills">
          <SkillsTalents
            memberId={memberId}
            memberName={memberName}
            skills={skills}
            onSkillsUpdate={setSkills}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}






















