"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  UserPlus, 
  Users, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Eye,
  Edit,
  MessageSquare,
  Gift,
  Heart,
  Star,
  TrendingUp,
  User,
  Plus,
  Filter,
  Download,
  Loader2
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useVisitors, type Visitor } from "@/lib/hooks/use-visitors"

interface VisitorStats {
  totalVisitors: number
  firstTimeVisitors: number
  returningVisitors: number
  thisMonthVisitors: number
  conversionRate: number
  averageVisitsPerVisitor: number
  topSource: string
  followUpPending: number
}

export default function VisitorsPage() {
  const { visitors, loading, error, addVisitor, updateVisitor, deleteVisitor } = useVisitors()

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false)
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null)
  const [newVisitor, setNewVisitor] = useState<Partial<Visitor>>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    visitDate: new Date().toISOString().split('T')[0],
    serviceType: "sunday_morning",
    visitCount: 1,
    status: "new",
    source: "walk_in",
    interests: [],
    followUpStatus: "none",
    ageGroup: "adult",
    maritalStatus: "single"
  })

  // Calculate statistics
  const stats: VisitorStats = {
    totalVisitors: visitors.length,
    firstTimeVisitors: visitors.filter(v => v.visitCount === 1).length,
    returningVisitors: visitors.filter(v => v.visitCount > 1).length,
    thisMonthVisitors: visitors.filter(v => new Date(v.visitDate).getMonth() === new Date().getMonth()).length,
    conversionRate: visitors.length > 0 ? Math.round((visitors.filter(v => v.status === "converted").length / visitors.length) * 100) : 0,
    averageVisitsPerVisitor: visitors.length > 0 ? Math.round(visitors.reduce((sum, v) => sum + v.visitCount, 0) / visitors.length * 10) / 10 : 0,
    topSource: (() => {
      if (visitors.length === 0) return "walk_in"
      const sourceCounts = visitors.reduce((acc, v) => {
        acc[v.source] = (acc[v.source] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      return Object.keys(sourceCounts).reduce((a, b) => 
        sourceCounts[a] > sourceCounts[b] ? a : b, "walk_in"
      )
    })(),
    followUpPending: visitors.filter(v => v.followUpStatus === "scheduled").length
  }

  const handleAddVisitor = async () => {
    if (!newVisitor.firstName || !newVisitor.lastName || !newVisitor.phone) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const result = await addVisitor({
      firstName: newVisitor.firstName!,
      lastName: newVisitor.lastName!,
      email: newVisitor.email,
      phone: newVisitor.phone!,
      address: newVisitor.address,
      city: newVisitor.city,
      visitDate: newVisitor.visitDate!,
      serviceType: newVisitor.serviceType!,
      visitCount: newVisitor.visitCount!,
      status: newVisitor.status!,
      source: newVisitor.source!,
      invitedBy: newVisitor.invitedBy,
      interests: newVisitor.interests || [],
      notes: newVisitor.notes,
      followUpStatus: newVisitor.followUpStatus!,
      assignedTo: newVisitor.assignedTo,
      nextFollowUpDate: newVisitor.nextFollowUpDate,
      ageGroup: newVisitor.ageGroup,
      maritalStatus: newVisitor.maritalStatus,
      childrenCount: newVisitor.children,
      occupation: newVisitor.occupation,
      howDidYouHear: newVisitor.howDidYouHear
    })

    if (result.success) {
      setNewVisitor({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        visitDate: new Date().toISOString().split('T')[0],
        serviceType: "sunday_morning",
        visitCount: 1,
        status: "new",
        source: "walk_in",
        interests: [],
        followUpStatus: "none",
        ageGroup: "adult",
        maritalStatus: "single"
      })
      setIsAddDialogOpen(false)
      toast({
        title: "Success",
        description: "Visitor added successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to add visitor",
        variant: "destructive",
      })
    }
  }

  const handleStatusChange = async (visitorId: string, newStatus: string) => {
    try {
      const result = await updateVisitor(visitorId, {
        status: newStatus as any,
        conversionDate: newStatus === "converted" ? new Date().toISOString().split('T')[0] : undefined
      })
      
      if (result.success) {
        toast({
          title: "Status Updated",
          description: "Visitor status has been updated successfully",
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update visitor status",
          variant: "destructive",
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to update visitor status",
        variant: "destructive",
      })
    }
  }

  const handleFilterVisitors = () => {
    toast({
      title: "Filter Applied",
      description: "Visitor list has been filtered",
    })
  }

  const handleExportVisitors = () => {
    toast({
      title: "Export Started",
      description: "Generating visitor report...",
    })
  }

  const handleViewVisitor = (visitorId: string) => {
    const visitor = visitors.find(v => v.id === visitorId)
    if (visitor) {
      setSelectedVisitor(visitor)
      setIsViewDialogOpen(true)
    }
  }

  const handleEditVisitor = (visitorId: string) => {
    const visitor = visitors.find(v => v.id === visitorId)
    if (visitor) {
      setSelectedVisitor(visitor)
      setIsEditDialogOpen(true)
    }
  }

  const handleScheduleMeeting = (visitorId: string) => {
    const visitor = visitors.find(v => v.id === visitorId)
    if (visitor) {
      setSelectedVisitor(visitor)
      setIsScheduleDialogOpen(true)
    }
  }

  const handleViewMemberProfile = (visitorId: string) => {
    toast({
      title: "View Member Profile",
      description: `Opening member profile for ${visitorId}...`,
    })
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      new: "secondary",
      returning: "default",
      interested: "outline",
      converted: "outline",
      lost: "destructive"
    } as const

    const colors = {
      new: "bg-blue-100 text-blue-800",
      returning: "bg-green-100 text-green-800",
      interested: "bg-yellow-100 text-yellow-800",
      converted: "bg-purple-100 text-purple-800",
      lost: "bg-red-100 text-red-800"
    } as const

    return (
      <Badge className={colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {(status ? status.charAt(0).toUpperCase() + status.slice(1) : "")}
      </Badge>
    )
  }

  const getFollowUpBadge = (status: string) => {
    const variants = {
      none: "outline",
      scheduled: "default",
      contacted: "secondary",
      completed: "outline"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "outline"}>
        {(status ? status.charAt(0).toUpperCase() + status.slice(1) : "")}
      </Badge>
    )
  }

  const getServiceTypeLabel = (type: string) => {
    const labels = {
      sunday_morning: "Sunday Morning",
      sunday_evening: "Sunday Evening",
      midweek: "Midweek Service",
      special_event: "Special Event"
    }
    return labels[type as keyof typeof labels] || type
  }

  const getSourceLabel = (source: string) => {
    const labels = {
      walk_in: "Walk-in",
      invited: "Invited",
      online: "Online",
      advertisement: "Advertisement",
      referral: "Referral",
      other: "Other"
    }
    return labels[source as keyof typeof labels] || source
  }

  const getDaysSinceVisit = (visitDate: string) => {
    const visit = new Date(visitDate)
    const today = new Date()
    const diffTime = Math.abs(today.getTime() - visit.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading visitors...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500">Error loading visitors: {error}</p>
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Visitor Management</h1>
          <p className="text-muted-foreground">Track and manage church visitors, first-time and returning</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleFilterVisitors}>
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" onClick={handleExportVisitors}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Visitor
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Visitor</DialogTitle>
                <DialogDescription>
                  Record a new visitor to the church
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first-name">First Name *</Label>
                    <Input
                      id="first-name"
                      value={newVisitor.firstName || ""}
                      onChange={(e) => setNewVisitor({...newVisitor, firstName: e.target.value})}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name">Last Name *</Label>
                    <Input
                      id="last-name"
                      value={newVisitor.lastName || ""}
                      onChange={(e) => setNewVisitor({...newVisitor, lastName: e.target.value})}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newVisitor.email || ""}
                      onChange={(e) => setNewVisitor({...newVisitor, email: e.target.value})}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      value={newVisitor.phone || ""}
                      onChange={(e) => setNewVisitor({...newVisitor, phone: e.target.value})}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={newVisitor.address || ""}
                    onChange={(e) => setNewVisitor({...newVisitor, address: e.target.value})}
                    placeholder="Enter street address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={newVisitor.city || ""}
                    onChange={(e) => setNewVisitor({...newVisitor, city: e.target.value})}
                    placeholder="City"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="visit-date">Visit Date *</Label>
                    <Input
                      id="visit-date"
                      type="date"
                      value={newVisitor.visitDate || ""}
                      onChange={(e) => setNewVisitor({...newVisitor, visitDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service-type">Service Type</Label>
                    <Select value={newVisitor.serviceType} onValueChange={(value) => setNewVisitor({...newVisitor, serviceType: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sunday_morning">Sunday Morning</SelectItem>
                        <SelectItem value="sunday_evening">Sunday Evening</SelectItem>
                        <SelectItem value="midweek">Midweek Service</SelectItem>
                        <SelectItem value="special_event">Special Event</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="source">How did they hear about us?</Label>
                    <Select value={newVisitor.source} onValueChange={(value) => setNewVisitor({...newVisitor, source: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="walk_in">Walk-in</SelectItem>
                        <SelectItem value="invited">Invited by member</SelectItem>
                        <SelectItem value="online">Online/Website</SelectItem>
                        <SelectItem value="advertisement">Advertisement</SelectItem>
                        <SelectItem value="referral">Referral</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invited-by">Invited By (if applicable)</Label>
                    <Input
                      id="invited-by"
                      value={newVisitor.invitedBy || ""}
                      onChange={(e) => setNewVisitor({...newVisitor, invitedBy: e.target.value})}
                      placeholder="Member name"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age-group">Age Group</Label>
                    <Select value={newVisitor.ageGroup} onValueChange={(value) => setNewVisitor({...newVisitor, ageGroup: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="child">Child (0-12)</SelectItem>
                        <SelectItem value="teen">Teen (13-17)</SelectItem>
                        <SelectItem value="young_adult">Young Adult (18-30)</SelectItem>
                        <SelectItem value="adult">Adult (31-65)</SelectItem>
                        <SelectItem value="senior">Senior (65+)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="marital-status">Marital Status</Label>
                    <Select value={newVisitor.maritalStatus} onValueChange={(value) => setNewVisitor({...newVisitor, maritalStatus: value as any})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">Single</SelectItem>
                        <SelectItem value="married">Married</SelectItem>
                        <SelectItem value="divorced">Divorced</SelectItem>
                        <SelectItem value="widowed">Widowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occupation">Occupation</Label>
                  <Input
                    id="occupation"
                    value={newVisitor.occupation || ""}
                    onChange={(e) => setNewVisitor({...newVisitor, occupation: e.target.value})}
                    placeholder="Enter occupation"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={newVisitor.notes || ""}
                    onChange={(e) => setNewVisitor({...newVisitor, notes: e.target.value})}
                    placeholder="Additional notes about the visitor..."
                  />
                </div>
                <Button onClick={handleAddVisitor} className="w-full">
                  Add Visitor
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Visitors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVisitors}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">First-Time Visitors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.firstTimeVisitors}</div>
            <p className="text-xs text-muted-foreground">This month: {stats.thisMonthVisitors}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.conversionRate}%</div>
            <p className="text-xs text-muted-foreground">Visitors to members</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Follow-up Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.followUpPending}</div>
            <p className="text-xs text-muted-foreground">Need follow-up</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All ({visitors.length})</TabsTrigger>
          <TabsTrigger value="new">New ({visitors.filter(v => v.status === "new").length})</TabsTrigger>
          <TabsTrigger value="returning">Returning ({visitors.filter(v => v.status === "returning").length})</TabsTrigger>
          <TabsTrigger value="interested">Interested ({visitors.filter(v => v.status === "interested").length})</TabsTrigger>
          <TabsTrigger value="converted">Converted ({visitors.filter(v => v.status === "converted").length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>All Visitors</CardTitle>
              <CardDescription>Complete visitor database</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visitor</TableHead>
                      <TableHead>Visit Date</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Visits</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Follow-up</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visitors.map((visitor) => (
                      <TableRow key={visitor.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-muted rounded-lg">
                              <User className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="font-medium">{visitor.firstName} {visitor.lastName}</div>
                              <div className="text-sm text-muted-foreground">
                                {visitor.phone} {visitor.email && `• ${visitor.email}`}
                              </div>
                              {visitor.invitedBy && (
                                <div className="text-xs text-muted-foreground">
                                  Invited by: {visitor.invitedBy}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {new Date(visitor.visitDate).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getDaysSinceVisit(visitor.visitDate)} days ago
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{getServiceTypeLabel(visitor.serviceType)}</TableCell>
                        <TableCell className="text-sm">{getSourceLabel(visitor.source)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            <span className="font-medium">{visitor.visitCount}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(visitor.status)}</TableCell>
                        <TableCell>{getFollowUpBadge(visitor.followUpStatus)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleViewVisitor(visitor.id)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEditVisitor(visitor.id)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleScheduleMeeting(visitor.id)}>
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="new" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>New Visitors</CardTitle>
              <CardDescription>First-time visitors who need follow-up</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {visitors.filter(v => v.status === "new").map((visitor) => (
                  <div key={visitor.id} className="p-4 border rounded-lg bg-blue-50 border-blue-200">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <UserPlus className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium text-blue-900">{visitor.firstName} {visitor.lastName}</div>
                          <div className="text-sm text-blue-700">
                            Visited: {new Date(visitor.visitDate).toLocaleDateString()} • {getServiceTypeLabel(visitor.serviceType)}
                          </div>
                          <div className="text-xs text-blue-600 mt-1">
                            {visitor.phone} {visitor.email && `• ${visitor.email}`}
                          </div>
                          {visitor.notes && (
                            <div className="text-sm text-blue-700 mt-2">
                              Notes: {visitor.notes}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusChange(visitor.id, "interested")}
                        >
                          Mark Interested
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                        >
                          Schedule Follow-up
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="returning" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Returning Visitors</CardTitle>
              <CardDescription>Visitors who have returned multiple times</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {visitors.filter(v => v.status === "returning").map((visitor) => (
                  <div key={visitor.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Users className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium">{visitor.firstName} {visitor.lastName}</div>
                          <div className="text-sm text-muted-foreground">
                            {visitor.visitCount} visits • Last: {new Date(visitor.visitDate).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {visitor.phone} {visitor.email && `• ${visitor.email}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusChange(visitor.id, "interested")}
                        >
                          Mark Interested
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusChange(visitor.id, "converted")}
                        >
                          Convert to Member
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interested" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Interested Visitors</CardTitle>
              <CardDescription>Visitors showing interest in joining</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {visitors.filter(v => v.status === "interested").map((visitor) => (
                  <div key={visitor.id} className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                          <Heart className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div>
                          <div className="font-medium text-yellow-900">{visitor.firstName} {visitor.lastName}</div>
                          <div className="text-sm text-yellow-700">
                            {visitor.visitCount} visits • Interested in: {visitor.interests.join(", ")}
                          </div>
                          {visitor.notes && (
                            <div className="text-sm text-yellow-700 mt-2">
                              Notes: {visitor.notes}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusChange(visitor.id, "converted")}
                        >
                          Convert to Member
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleScheduleMeeting(visitor.id)}>
                          Schedule Meeting
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="converted" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Converted Members</CardTitle>
              <CardDescription>Visitors who have become members</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {visitors.filter(v => v.status === "converted").map((visitor) => (
                  <div key={visitor.id} className="p-4 border rounded-lg bg-green-50 border-green-200">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <div className="font-medium text-green-900">{visitor.firstName} {visitor.lastName}</div>
                          <div className="text-sm text-green-700">
                            Converted: {visitor.conversionDate ? new Date(visitor.conversionDate).toLocaleDateString() : "N/A"}
                          </div>
                          <div className="text-xs text-green-600 mt-1">
                            Member ID: {visitor.memberId || "Pending"}
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleViewMemberProfile(visitor.id)}>
                        View Member Profile
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Visitor Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Visitor Details</DialogTitle>
            <DialogDescription>
              Complete information about {selectedVisitor?.firstName} {selectedVisitor?.lastName}
            </DialogDescription>
          </DialogHeader>
          {selectedVisitor && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Name</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedVisitor.firstName} {selectedVisitor.lastName}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Phone</Label>
                  <p className="text-sm text-muted-foreground">{selectedVisitor.phone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm text-muted-foreground">{selectedVisitor.email || "Not provided"}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Visit Date</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedVisitor.visitDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Service Type</Label>
                  <p className="text-sm text-muted-foreground">
                    {getServiceTypeLabel(selectedVisitor.serviceType)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedVisitor.status)}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Address</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedVisitor.address ? `${selectedVisitor.address}, ${selectedVisitor.city}` : "Not provided"}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Age Group</Label>
                  <p className="text-sm text-muted-foreground">
                    {selectedVisitor.ageGroup ? (selectedVisitor.ageGroup.charAt(0).toUpperCase() + selectedVisitor.ageGroup.slice(1)) : "Not specified"}
                  </p>
                </div>
              </div>
              {selectedVisitor.notes && (
                <div>
                  <Label className="text-sm font-medium">Notes</Label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedVisitor.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Visitor Modal */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Visitor</DialogTitle>
            <DialogDescription>
              Update information for {selectedVisitor?.firstName} {selectedVisitor?.lastName}
            </DialogDescription>
          </DialogHeader>
          {selectedVisitor && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-first-name">First Name</Label>
                  <Input
                    id="edit-first-name"
                    value={selectedVisitor.firstName}
                    onChange={(e) => setSelectedVisitor({...selectedVisitor, firstName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-last-name">Last Name</Label>
                  <Input
                    id="edit-last-name"
                    value={selectedVisitor.lastName}
                    onChange={(e) => setSelectedVisitor({...selectedVisitor, lastName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Phone</Label>
                  <Input
                    id="edit-phone"
                    value={selectedVisitor.phone || ""}
                    onChange={(e) => setSelectedVisitor({...selectedVisitor, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    value={selectedVisitor.email || ""}
                    onChange={(e) => setSelectedVisitor({...selectedVisitor, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select 
                    value={selectedVisitor.status} 
                    onValueChange={(value) => setSelectedVisitor({...selectedVisitor, status: value as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="returning">Returning</SelectItem>
                      <SelectItem value="interested">Interested</SelectItem>
                      <SelectItem value="converted">Converted</SelectItem>
                      <SelectItem value="lost">Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-follow-up">Follow-up Status</Label>
                  <Select 
                    value={selectedVisitor.followUpStatus || "pending"} 
                    onValueChange={(value) => setSelectedVisitor({...selectedVisitor, followUpStatus: value as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea
                  id="edit-notes"
                  value={selectedVisitor.notes || ""}
                  onChange={(e) => setSelectedVisitor({...selectedVisitor, notes: e.target.value})}
                  placeholder="Additional notes about the visitor..."
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={async () => {
                  if (selectedVisitor) {
                    const result = await updateVisitor(selectedVisitor.id, selectedVisitor)
                    if (result.success) {
                      toast({
                        title: "Success",
                        description: "Visitor updated successfully",
                      })
                      setIsEditDialogOpen(false)
                    } else {
                      toast({
                        title: "Error",
                        description: result.error || "Failed to update visitor",
                        variant: "destructive",
                      })
                    }
                  }
                }}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Schedule Meeting Modal */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Meeting</DialogTitle>
            <DialogDescription>
              Schedule a follow-up meeting with {selectedVisitor?.firstName} {selectedVisitor?.lastName}
            </DialogDescription>
          </DialogHeader>
          {selectedVisitor && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="meeting-date">Meeting Date</Label>
                <Input
                  id="meeting-date"
                  type="date"
                  value={selectedVisitor.nextFollowUpDate || ""}
                  onChange={(e) => setSelectedVisitor({...selectedVisitor, nextFollowUpDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meeting-notes">Meeting Notes</Label>
                <Textarea
                  id="meeting-notes"
                  placeholder="Notes about the scheduled meeting..."
                  value={selectedVisitor.notes || ""}
                  onChange={(e) => setSelectedVisitor({...selectedVisitor, notes: e.target.value})}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={async () => {
                  if (selectedVisitor) {
                    const result = await updateVisitor(selectedVisitor.id, {
                      ...selectedVisitor,
                      followUpStatus: "scheduled"
                    })
                    if (result.success) {
                      toast({
                        title: "Success",
                        description: "Meeting scheduled successfully",
                      })
                      setIsScheduleDialogOpen(false)
                    } else {
                      toast({
                        title: "Error",
                        description: result.error || "Failed to schedule meeting",
                        variant: "destructive",
                      })
                    }
                  }
                }}>
                  Schedule Meeting
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
