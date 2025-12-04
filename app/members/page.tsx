"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  Calendar,
  Loader2,
  User,
  Link2,
  Copy,
} from "lucide-react"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { useMembers, type Member } from "@/lib/hooks/use-members"

export default function MembersPage() {
  const { members, loading, error, addMember, updateMember, deleteMember } = useMembers()

  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [newMember, setNewMember] = useState<Partial<Member>>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    joinDate: new Date().toISOString().split('T')[0],
    status: "active",
    department: "",
    address: "",
    maritalStatus: "SINGLE",
    dateOfBirth: "",
    emergencyContact: "",
    emergencyPhone: ""
  })
  const [registrationLink, setRegistrationLink] = useState("/member-intake")

  useEffect(() => {
    if (typeof window === "undefined") return

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      window.location.origin

    setRegistrationLink(`${baseUrl.replace(/\/$/, "")}/member-intake`)
  }, [])

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || member.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleAddMember = async () => {
    if (!newMember.firstName || !newMember.lastName) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const result = await addMember({
      firstName: newMember.firstName,
      lastName: newMember.lastName,
      email: newMember.email || "",
      phone: newMember.phone || "",
      joinDate: newMember.joinDate || new Date().toISOString().split('T')[0],
      status: newMember.status as 'active' | 'inactive' | 'visitor' || "active",
      department: newMember.department || "",
      address: newMember.address || "",
      role: "MEMBER",
      maritalStatus: (newMember.maritalStatus as any) || 'SINGLE',
      dateOfBirth: newMember.dateOfBirth || undefined,
      emergencyContact: newMember.emergencyContact || undefined,
      emergencyPhone: newMember.emergencyPhone || undefined
    })

    if (result.success) {
      setNewMember({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        joinDate: new Date().toISOString().split('T')[0],
        status: "active",
        department: "",
        address: "",
        maritalStatus: "SINGLE",
        dateOfBirth: "",
        emergencyContact: "",
        emergencyPhone: ""
      })
      setIsAddDialogOpen(false)
      toast({
        title: "Success",
        description: "Member added successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to add member",
        variant: "destructive",
      })
    }
  }

  const handleEditMember = (member: Member) => {
    setSelectedMember(member)
    setIsEditDialogOpen(true)
  }

  const handleUpdateMember = async () => {
    if (!selectedMember) return

    const result = await updateMember(selectedMember.id, selectedMember)
    
    if (result.success) {
      setIsEditDialogOpen(false)
      setSelectedMember(null)
      toast({
        title: "Success",
        description: "Member updated successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update member",
        variant: "destructive",
      })
    }
  }

  const handleDeleteMember = async (memberId: string) => {
    const result = await deleteMember(memberId)
    
    if (result.success) {
      toast({
        title: "Success",
        description: "Member deleted successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to delete member",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "default",
      inactive: "secondary",
      visitor: "outline"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {(status ? status.charAt(0).toUpperCase() + status.slice(1) : "")}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading members...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500">Error loading members: {error}</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Retry
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Members</h1>
          <p className="text-muted-foreground">Manage your church members and their information</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/member-registration">
            <Button variant="outline">
              <User className="mr-2 h-4 w-4" />
              Member Registration
            </Button>
          </Link>


          <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Link2 className="mr-2 h-4 w-4" />
                Share Registration Link
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Share the member registration link</DialogTitle>
                <DialogDescription>
                  Share this link with prospective members so they can submit their details without logging in.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="registrationLink">Registration link</Label>
                  <div className="flex items-center gap-2">
                    <Input id="registrationLink" value={registrationLink} readOnly />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(registrationLink)
                          toast({
                            title: "Link copied",
                            description: "The registration link has been copied to your clipboard.",
                          })
                        } catch (error) {
                          console.error("Clipboard copy failed", error)
                          toast({
                            title: "Copy failed",
                            description: "Unable to copy the link. Please copy it manually.",
                            variant: "destructive",
                          })
                        }
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Members can fill out this form to submit their information. New submissions will appear in the members list once approved.
                </p>
                <div className="flex justify-end">
                  <Button type="button" onClick={() => setIsShareDialogOpen(false)}>
                    Done
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Member
              </Button>
            </DialogTrigger>

            <DialogContent className="w-[90vw] max-w-4xl">
              <DialogHeader>
                <DialogTitle>Add New Member</DialogTitle>
                <DialogDescription>Add a new member to the church directory</DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="grid grid-cols-2 gap-4 md:col-span-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={newMember.firstName || ""}
                      onChange={(e) => setNewMember({ ...newMember, firstName: e.target.value })}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={newMember.lastName || ""}
                      onChange={(e) => setNewMember({ ...newMember, lastName: e.target.value })}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newMember.email || ""}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={newMember.phone || ""}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Select onValueChange={(value) => setNewMember({ ...newMember, department: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="worship">Worship Team</SelectItem>
                      <SelectItem value="children">Children's Ministry</SelectItem>
                      <SelectItem value="youth">Youth Ministry</SelectItem>
                      <SelectItem value="men">Men's Ministry</SelectItem>
                      <SelectItem value="women">Women's Ministry</SelectItem>
                      <SelectItem value="outreach">Outreach</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maritalStatus">Marital Status</Label>
                    <Select
                      value={newMember.maritalStatus || "SINGLE"}
                      onValueChange={(value) => setNewMember({ ...newMember, maritalStatus: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select marital status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SINGLE">Single</SelectItem>
                        <SelectItem value="MARRIED">Married</SelectItem>
                        <SelectItem value="DIVORCED">Divorced</SelectItem>
                        <SelectItem value="WIDOWED">Widowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dob">Birthday</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={newMember.dateOfBirth || ""}
                      onChange={(e) => setNewMember({ ...newMember, dateOfBirth: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input
                      id="emergencyContact"
                      value={newMember.emergencyContact || ""}
                      onChange={(e) => setNewMember({ ...newMember, emergencyContact: e.target.value })}
                      placeholder="Contact name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyPhone">Emergency Phone</Label>
                    <Input
                      id="emergencyPhone"
                      value={newMember.emergencyPhone || ""}
                      onChange={(e) => setNewMember({ ...newMember, emergencyPhone: e.target.value })}
                      placeholder="Contact phone"
                    />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={newMember.address || ""}
                    onChange={(e) => setNewMember({ ...newMember, address: e.target.value })}
                    placeholder="Enter address"
                  />
                </div>

                <div className="flex gap-2 md:col-span-2">
                  <Button onClick={handleAddMember} className="flex-1">
                    Add Member
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search members..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Members</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="visitor">Visitors</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Member Directory ({filteredMembers.length} members)</CardTitle>
          <CardDescription>Complete list of church members</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Join Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage 
                          src={member.profilePhotoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${member.firstName}%20${member.lastName}`} 
                          alt={`${member.firstName} ${member.lastName}`} 
                        />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span>{member.firstName} {member.lastName}</span>
                    </div>
                  </TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.phone}</TableCell>
                  <TableCell>{member.department}</TableCell>
                  <TableCell>{getStatusBadge(member.status)}</TableCell>
                  <TableCell>{new Date(member.joinDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Link href={`/members/${member.id}`}>
                        <Button variant="outline" size="sm">
                          <User className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="outline" size="sm" onClick={() => handleEditMember(member)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteMember(member.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Member</DialogTitle>
            <DialogDescription>Update member information</DialogDescription>
          </DialogHeader>

          {selectedMember && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editFirstName">First Name</Label>
                  <Input
                    id="editFirstName"
                    value={selectedMember.firstName}
                    onChange={(e) => setSelectedMember({ ...selectedMember, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editLastName">Last Name</Label>
                  <Input
                    id="editLastName"
                    value={selectedMember.lastName}
                    onChange={(e) => setSelectedMember({ ...selectedMember, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editEmail">Email</Label>
                <Input
                  id="editEmail"
                  type="email"
                  value={selectedMember.email}
                  onChange={(e) => setSelectedMember({ ...selectedMember, email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="editPhone">Phone</Label>
                <Input
                  id="editPhone"
                  value={selectedMember.phone}
                  onChange={(e) => setSelectedMember({ ...selectedMember, phone: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="editStatus">Status</Label>
                <Select value={selectedMember.status} onValueChange={(value) => setSelectedMember({ ...selectedMember, status: value as any })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="visitor">Visitor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleUpdateMember} className="flex-1">
                  Update Member
                </Button>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}