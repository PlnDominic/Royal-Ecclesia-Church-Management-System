"use client"

import { useState } from "react"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "@/hooks/use-toast"
import { Loader2, CheckCircle2, Plus, Trash2 } from "lucide-react"

const ghanaRegions = [
  "Ahafo",
  "Ashanti",
  "Bono",
  "Bono East",
  "Central",
  "Eastern",
  "Greater Accra",
  "Northern",
  "North East",
  "Oti",
  "Savannah",
  "Upper East",
  "Upper West",
  "Volta",
  "Western",
  "Western North",
]

const maritalStatuses = [
  { value: "SINGLE", label: "Single" },
  { value: "MARRIED", label: "Married" },
  { value: "DIVORCED", label: "Divorced" },
  { value: "WIDOWED", label: "Widowed" },
]

const familyRelationshipOptions = [
  { value: "spouse", label: "Spouse" },
  { value: "parent", label: "Parent" },
  { value: "child", label: "Child" },
  { value: "sibling", label: "Sibling" },
  { value: "guardian", label: "Guardian" },
  { value: "other", label: "Other" },
]

const ministryOptions = [
  "Worship Team",
  "Children's Ministry",
  "Youth Ministry",
  "Hospitality",
  "Technical Team",
  "Outreach",
  "Prayer Team",
  "Administration",
]

const milestoneOptions = [
  { value: "BAPTISM", label: "Baptism" },
  { value: "MEMBERSHIP", label: "Church Membership" },
  { value: "CONFIRMATION", label: "Confirmation" },
  { value: "MARRIAGE", label: "Marriage" },
  { value: "ORDINATION", label: "Ordination" },
  { value: "OTHER", label: "Other" },
]

const skillCategories = [
  { value: "music", label: "Music" },
  { value: "teaching", label: "Teaching" },
  { value: "administration", label: "Administration" },
  { value: "hospitality", label: "Hospitality" },
  { value: "technical", label: "Technical" },
  { value: "outreach", label: "Outreach" },
  { value: "children", label: "Children" },
  { value: "youth", label: "Youth" },
  { value: "seniors", label: "Seniors" },
  { value: "other", label: "Other" },
]

const skillProficiencyLevels = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
]

type FormState = {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  region: string
  dateOfBirth: string
  maritalStatus: string
  occupation: string
  emergencyContact: string
  emergencyPhone: string
  householdSize: string
  notes: string
}

type ProfilePhotoPayload = {
  fileName: string
  contentType: string
  base64: string
}

type FamilyConnectionDraft = {
  name: string
  email: string
  relationship: string
  notes: string
}

type MinistryDraft = {
  ministryName: string
  role: string
  startDate: string
  endDate: string
  isActive: boolean
  notes: string
}

type MilestoneDraft = {
  type: string
  date: string
  location: string
  officiant: string
  notes: string
}

type SkillDraft = {
  name: string
  category: string
  proficiency: string
  experienceYears: string
  available: boolean
  notes: string
}

const emptyForm: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  region: "",
  dateOfBirth: "",
  maritalStatus: "SINGLE",
  occupation: "",
  emergencyContact: "",
  emergencyPhone: "",
  householdSize: "",
  notes: "",
}

const blankFamilyConnection: FamilyConnectionDraft = {
  name: "",
  email: "",
  relationship: "spouse",
  notes: "",
}

const blankMinistry: MinistryDraft = {
  ministryName: "",
  role: "Member",
  startDate: "",
  endDate: "",
  isActive: true,
  notes: "",
}

const blankMilestone: MilestoneDraft = {
  type: "BAPTISM",
  date: "",
  location: "",
  officiant: "",
  notes: "",
}

const blankSkill: SkillDraft = {
  name: "",
  category: "music",
  proficiency: "beginner",
  experienceYears: "",
  available: true,
  notes: "",
}

export default function MemberIntakePage() {
  const [status, setStatus] = useState<"ready" | "submitted">("ready")
  const [form, setForm] = useState<FormState>(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const [familyConnections, setFamilyConnections] = useState<FamilyConnectionDraft[]>([])
  const [familyDraft, setFamilyDraft] = useState<FamilyConnectionDraft>(blankFamilyConnection)

  const [ministryInvolvement, setMinistryInvolvement] = useState<MinistryDraft[]>([])
  const [ministryDraft, setMinistryDraft] = useState<MinistryDraft>(blankMinistry)

  const [milestones, setMilestones] = useState<MilestoneDraft[]>([])
  const [milestoneDraft, setMilestoneDraft] = useState<MilestoneDraft>(blankMilestone)

  const [skills, setSkills] = useState<SkillDraft[]>([])
  const [skillDraft, setSkillDraft] = useState<SkillDraft>(blankSkill)

  const [profilePhoto, setProfilePhoto] = useState<ProfilePhotoPayload | null>(null)
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null)

  const updateForm = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddFamilyConnection = () => {
    if (!familyDraft.name.trim()) {
      toast({ title: "Family member name is required", variant: "destructive" })
      return
    }

    setFamilyConnections((prev) => [...prev, familyDraft])
    setFamilyDraft(blankFamilyConnection)
  }

  const handleRemoveFamilyConnection = (index: number) => {
    setFamilyConnections((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAddMinistry = () => {
    if (!ministryDraft.ministryName.trim()) {
      toast({ title: "Select a ministry", variant: "destructive" })
      return
    }
    setMinistryInvolvement((prev) => [...prev, ministryDraft])
    setMinistryDraft(blankMinistry)
  }

  const handleRemoveMinistry = (index: number) => {
    setMinistryInvolvement((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAddMilestone = () => {
    if (!milestoneDraft.date) {
      toast({ title: "Milestone date is required", variant: "destructive" })
      return
    }
    setMilestones((prev) => [...prev, milestoneDraft])
    setMilestoneDraft(blankMilestone)
  }

  const handleRemoveMilestone = (index: number) => {
    setMilestones((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAddSkill = () => {
    if (!skillDraft.name.trim()) {
      toast({ title: "Skill name is required", variant: "destructive" })
      return
    }
    setSkills((prev) => [...prev, skillDraft])
    setSkillDraft(blankSkill)
  }

  const handleRemoveSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== index))
  }

  const handleProfilePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please choose an image file", variant: "destructive" })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max size is 5MB", variant: "destructive" })
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result === "string") {
        const [, base64] = result.split(",")
        if (!base64) {
          toast({ title: "Upload failed", description: "Could not read file", variant: "destructive" })
          return
        }

        setProfilePhoto({
          fileName: file.name,
          contentType: file.type,
          base64,
        })
        setProfilePhotoPreview(result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.region) {
      toast({ title: "Region is required", variant: "destructive" })
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        ...form,
        householdSize: form.householdSize ? Number(form.householdSize) : undefined,
        familyConnections: familyConnections.map((entry) => ({
          name: entry.name.trim(),
          email: entry.email.trim() || undefined,
          relationship: entry.relationship,
          notes: entry.notes.trim() || undefined,
        })),
        ministries: ministryInvolvement.map((entry) => ({
          ministryName: entry.ministryName.trim(),
          role: entry.role.trim() || "Member",
          startDate: entry.startDate || undefined,
          endDate: entry.endDate || undefined,
          isActive: entry.isActive,
          notes: entry.notes.trim() || undefined,
        })),
        spiritualMilestones: milestones.map((entry) => ({
          type: entry.type,
          date: entry.date,
          location: entry.location.trim() || undefined,
          officiant: entry.officiant.trim() || undefined,
          notes: entry.notes.trim() || undefined,
        })),
        skills: skills.map((entry) => ({
          name: entry.name.trim(),
          category: entry.category,
          proficiency: entry.proficiency,
          experienceYears: entry.experienceYears ? Number(entry.experienceYears) : undefined,
          available: entry.available,
          notes: entry.notes.trim() || undefined,
        })),
        profilePhoto: profilePhoto ?? undefined,
      }

      const res = await fetch("/api/member-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!data.success) {
        throw new Error(data.error || "Unable to submit information")
      }

      toast({
        title: "Information submitted",
        description: "Thank you! Your details have been recorded successfully.",
      })

      setStatus("submitted")
    } catch (error) {
      console.error("Failed to submit intake form", error)
      toast({
        title: "Submission failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (status === "submitted") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-100/20 via-background to-muted/40 flex items-center justify-center p-6">
        <Card className="max-w-lg w-full">
          <CardHeader className="space-y-3 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
            <CardTitle className="text-2xl">Thank You!</CardTitle>
            <CardDescription>
              Your information has been received. A team member will reach out if any additional details are needed.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-muted/40 py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Member Information Form</h1>
          <p className="text-muted-foreground">
            Please provide your details so we can keep our church records up to date. This form can be completed by anyone joining the community.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Share your information</CardTitle>
            <CardDescription>
              Complete the sections below. You can add family connections, ministries, milestones, and skills to help us serve you better.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-8" onSubmit={handleSubmit}>
              <section className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">Contact Details</h2>
                  <p className="text-sm text-muted-foreground">Tell us how we can reach you.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="profilePhoto">Profile photo</Label>
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 overflow-hidden rounded-full border bg-muted">
                        {profilePhotoPreview ? (
                          <Image
                            src={profilePhotoPreview}
                            alt="Profile preview"
                            width={64}
                            height={64}
                            className="h-full w-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                            Photo
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <Input id="profilePhoto" type="file" accept="image/*" onChange={handleProfilePhotoSelect} />
                        <p className="text-xs text-muted-foreground">JPG or PNG up to 5MB</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={form.firstName}
                      onChange={(e) => updateForm("firstName", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={form.lastName}
                      onChange={(e) => updateForm("lastName", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateForm("email", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={form.address}
                      onChange={(e) => updateForm("address", e.target.value)}
                      placeholder="Street address"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City/Town</Label>
                      <Input
                        id="city"
                        value={form.city}
                        onChange={(e) => updateForm("city", e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Region *</Label>
                      <Select
                        value={form.region}
                        onValueChange={(value) => updateForm("region", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent>
                          {ghanaRegions.map((region) => (
                            <SelectItem key={region} value={region}>
                              {region}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => updateForm("dateOfBirth", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maritalStatus">Marital Status</Label>
                    <Select
                      value={form.maritalStatus}
                      onValueChange={(value) => updateForm("maritalStatus", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select marital status" />
                      </SelectTrigger>
                      <SelectContent>
                        {maritalStatuses.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="occupation">Occupation</Label>
                    <Input
                      id="occupation"
                      value={form.occupation}
                      onChange={(e) => updateForm("occupation", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="householdSize">Household Size</Label>
                    <Input
                      id="householdSize"
                      type="number"
                      min={1}
                      value={form.householdSize}
                      onChange={(e) => updateForm("householdSize", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input
                      id="emergencyContact"
                      value={form.emergencyContact}
                      onChange={(e) => updateForm("emergencyContact", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyPhone">Emergency Phone</Label>
                    <Input
                      id="emergencyPhone"
                      value={form.emergencyPhone}
                      onChange={(e) => updateForm("emergencyPhone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Tell us more about yourself</Label>
                  <Textarea
                    id="notes"
                    value={form.notes}
                    onChange={(e) => updateForm("notes", e.target.value)}
                    placeholder="Share ministries you are interested in, skills, or any other information."
                  />
                </div>
              </section>

              <section className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">Family Connections</h2>
                  <p className="text-sm text-muted-foreground">
                    Connect with family members who already attend Kadosh Royal Ecclesia. Add their name and, if possible, the email they use with the church.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="familyName">Family member name</Label>
                    <Input
                      id="familyName"
                      value={familyDraft.name}
                      onChange={(e) => setFamilyDraft((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g. Ama Boateng"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="familyEmail">Email (optional)</Label>
                    <Input
                      id="familyEmail"
                      type="email"
                      value={familyDraft.email}
                      onChange={(e) => setFamilyDraft((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="family@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Relationship</Label>
                    <Select
                      value={familyDraft.relationship}
                      onValueChange={(value) => setFamilyDraft((prev) => ({ ...prev, relationship: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        {familyRelationshipOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="familyNotes">Notes (optional)</Label>
                    <Input
                      id="familyNotes"
                      value={familyDraft.notes}
                      onChange={(e) => setFamilyDraft((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Any additional details"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="button" variant="secondary" onClick={handleAddFamilyConnection}>
                    <Plus className="mr-2 h-4 w-4" /> Add family connection
                  </Button>
                </div>
                {familyConnections.length > 0 && (
                  <div className="space-y-3">
                    {familyConnections.map((connection, index) => (
                      <div
                        key={`${connection.name}-${index}`}
                        className="flex items-center justify-between rounded-lg border p-4"
                      >
                        <div>
                          <p className="font-medium">{connection.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {familyRelationshipOptions.find((opt) => opt.value === connection.relationship)?.label || connection.relationship}
                            {connection.email ? ` · ${connection.email}` : ""}
                          </p>
                          {connection.notes ? (
                            <p className="text-sm text-muted-foreground">Notes: {connection.notes}</p>
                          ) : null}
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveFamilyConnection(index)}>
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove family connection</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">Ministry Involvement</h2>
                  <p className="text-sm text-muted-foreground">
                    Let us know where you currently serve or would like to get involved.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Ministry</Label>
                    <Select
                      value={ministryDraft.ministryName}
                      onValueChange={(value) => setMinistryDraft((prev) => ({ ...prev, ministryName: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select ministry" />
                      </SelectTrigger>
                      <SelectContent>
                        {ministryOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ministryRole">Role</Label>
                    <Input
                      id="ministryRole"
                      value={ministryDraft.role}
                      onChange={(e) => setMinistryDraft((prev) => ({ ...prev, role: e.target.value }))}
                      placeholder="e.g. Singer, Coordinator"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ministryStart">Start date</Label>
                    <Input
                      id="ministryStart"
                      type="date"
                      value={ministryDraft.startDate}
                      onChange={(e) => setMinistryDraft((prev) => ({ ...prev, startDate: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ministryEnd">End date (if applicable)</Label>
                    <Input
                      id="ministryEnd"
                      type="date"
                      value={ministryDraft.endDate}
                      onChange={(e) => setMinistryDraft((prev) => ({ ...prev, endDate: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="ministryActive"
                      checked={ministryDraft.isActive}
                      onCheckedChange={(checked) =>
                        setMinistryDraft((prev) => ({ ...prev, isActive: checked === true }))
                      }
                    />
                    <Label htmlFor="ministryActive">I am currently active in this ministry</Label>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="ministryNotes">Notes (optional)</Label>
                    <Input
                      id="ministryNotes"
                      value={ministryDraft.notes}
                      onChange={(e) => setMinistryDraft((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Share any additional information"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="button" variant="secondary" onClick={handleAddMinistry}>
                    <Plus className="mr-2 h-4 w-4" /> Add ministry involvement
                  </Button>
                </div>
                {ministryInvolvement.length > 0 && (
                  <div className="space-y-3">
                    {ministryInvolvement.map((entry, index) => (
                      <div key={`${entry.ministryName}-${index}`} className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                          <p className="font-medium">{entry.ministryName}</p>
                          <p className="text-sm text-muted-foreground">
                            {entry.role}{entry.startDate ? ` · Since ${entry.startDate}` : ""}
                            {!entry.isActive ? " · Inactive" : ""}
                          </p>
                          {entry.notes ? (
                            <p className="text-sm text-muted-foreground">Notes: {entry.notes}</p>
                          ) : null}
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveMinistry(index)}>
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove ministry</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">Spiritual Milestones</h2>
                  <p className="text-sm text-muted-foreground">
                    Share important moments in your walk with Christ.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Milestone type</Label>
                    <Select
                      value={milestoneDraft.type}
                      onValueChange={(value) => setMilestoneDraft((prev) => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select milestone" />
                      </SelectTrigger>
                      <SelectContent>
                        {milestoneOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="milestoneDate">Date</Label>
                    <Input
                      id="milestoneDate"
                      type="date"
                      value={milestoneDraft.date}
                      onChange={(e) => setMilestoneDraft((prev) => ({ ...prev, date: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="milestoneLocation">Location (optional)</Label>
                    <Input
                      id="milestoneLocation"
                      value={milestoneDraft.location}
                      onChange={(e) => setMilestoneDraft((prev) => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="milestoneOfficiant">Officiant (optional)</Label>
                    <Input
                      id="milestoneOfficiant"
                      value={milestoneDraft.officiant}
                      onChange={(e) => setMilestoneDraft((prev) => ({ ...prev, officiant: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="milestoneNotes">Notes (optional)</Label>
                    <Input
                      id="milestoneNotes"
                      value={milestoneDraft.notes}
                      onChange={(e) => setMilestoneDraft((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Share any details you'd like us to know"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="button" variant="secondary" onClick={handleAddMilestone}>
                    <Plus className="mr-2 h-4 w-4" /> Add milestone
                  </Button>
                </div>
                {milestones.length > 0 && (
                  <div className="space-y-3">
                    {milestones.map((entry, index) => (
                      <div key={`${entry.type}-${entry.date}-${index}`} className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                          <p className="font-medium">
                            {milestoneOptions.find((option) => option.value === entry.type)?.label ?? entry.type}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {entry.date ? new Date(entry.date).toLocaleDateString() : "No date provided"}
                            {entry.location ? ` · ${entry.location}` : ""}
                          </p>
                          {entry.notes ? (
                            <p className="text-sm text-muted-foreground">Notes: {entry.notes}</p>
                          ) : null}
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveMilestone(index)}>
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove milestone</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold">Skills & Talents</h2>
                  <p className="text-sm text-muted-foreground">
                    Let us know how you would like to serve with your gifts and experience.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="skillName">Skill or talent</Label>
                    <Input
                      id="skillName"
                      value={skillDraft.name}
                      onChange={(e) => setSkillDraft((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g. Lead vocals, Event planning"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={skillDraft.category}
                      onValueChange={(value) => setSkillDraft((prev) => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {skillCategories.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Proficiency</Label>
                    <Select
                      value={skillDraft.proficiency}
                      onValueChange={(value) => setSkillDraft((prev) => ({ ...prev, proficiency: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {skillProficiencyLevels.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="skillExperience">Years of experience</Label>
                    <Input
                      id="skillExperience"
                      type="number"
                      min={0}
                      value={skillDraft.experienceYears}
                      onChange={(e) => setSkillDraft((prev) => ({ ...prev, experienceYears: e.target.value }))}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="skillAvailable"
                      checked={skillDraft.available}
                      onCheckedChange={(checked) => setSkillDraft((prev) => ({ ...prev, available: checked === true }))}
                    />
                    <Label htmlFor="skillAvailable">I am available to serve with this skill</Label>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="skillNotes">Notes (optional)</Label>
                    <Input
                      id="skillNotes"
                      value={skillDraft.notes}
                      onChange={(e) => setSkillDraft((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Share any additional information"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="button" variant="secondary" onClick={handleAddSkill}>
                    <Plus className="mr-2 h-4 w-4" /> Add skill or talent
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="space-y-3">
                    {skills.map((entry, index) => (
                      <div key={`${entry.name}-${index}`} className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                          <p className="font-medium">{entry.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {skillCategories.find((option) => option.value === entry.category)?.label || entry.category} · {skillProficiencyLevels.find((option) => option.value === entry.proficiency)?.label || entry.proficiency}
                            {entry.experienceYears ? ` · ${entry.experienceYears} yrs` : ""}
                            {!entry.available ? " · Not currently available" : ""}
                          </p>
                          {entry.notes ? (
                            <p className="text-sm text-muted-foreground">Notes: {entry.notes}</p>
                          ) : null}
                        </div>
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveSkill(index)}>
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Remove skill</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className="flex justify-end pt-4">
                <Button type="submit" className="min-w-[180px]" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Information"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
