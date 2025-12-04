"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Phone, Mail, MessageSquare, Calendar, User, CheckCircle, Clock, AlertCircle, Edit, Trash2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useFollowUps, FollowUp, CreateFollowUpData } from "@/lib/hooks/use-follow-ups"

export default function FollowUpsPage() {
  const { followUps, loading, error, addFollowUp, updateFollowUp, deleteFollowUp } = useFollowUps()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newFollowUp, setNewFollowUp] = useState<Partial<CreateFollowUpData>>({
    memberId: "",
    type: "call",
    priority: "medium",
    assignedTo: "",
    dueDate: "",
    description: "",
    notes: ""
  })

  const pendingFollowUps = followUps.filter(f => f.status === "pending").length
  const inProgressFollowUps = followUps.filter(f => f.status === "in_progress")
  const completedFollowUps = followUps.filter(f => f.status === "completed").length
  const urgentFollowUps = followUps.filter(f => f.priority === "urgent" && f.status !== "completed").length

  const handleAddFollowUp = async () => {
    if (!newFollowUp.memberId || !newFollowUp.description || !newFollowUp.assignedTo || !newFollowUp.dueDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      await addFollowUp(newFollowUp as CreateFollowUpData)
      setNewFollowUp({
        memberId: "",
        type: "call",
        priority: "medium",
        assignedTo: "",
        dueDate: "",
        description: "",
        notes: ""
      })
      setIsAddDialogOpen(false)

      toast({
        title: "Success",
        description: "Follow-up created successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create follow-up",
        variant: "destructive",
      })
    }
  }

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateFollowUp(id, { status: status as any })
      toast({
        title: "Updated",
        description: "Follow-up status updated",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update follow-up status",
        variant: "destructive",
      })
    }
  }

  const handleDeleteFollowUp = async (id: string) => {
    try {
      await deleteFollowUp(id)
      toast({
        title: "Success",
        description: "Follow-up deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete follow-up",
        variant: "destructive",
      })
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'visit': return <User className="h-4 w-4" />
      case 'call': return <Phone className="h-4 w-4" />
      case 'email': return <Mail className="h-4 w-4" />
      case 'text': return <MessageSquare className="h-4 w-4" />
      case 'prayer': return <Calendar className="h-4 w-4" />
      default: return <MessageSquare className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'in_progress':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800"><Clock className="h-3 w-3 mr-1" />In Progress</Badge>
      case 'completed':
        return <Badge variant="secondary" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>
      case 'cancelled':
        return <Badge variant="secondary" className="bg-red-100 text-red-800"><AlertCircle className="h-3 w-3 mr-1" />Cancelled</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'low':
        return <Badge variant="outline" className="text-gray-600">Low</Badge>
      case 'medium':
        return <Badge variant="outline" className="text-blue-600">Medium</Badge>
      case 'high':
        return <Badge variant="outline" className="text-orange-600">High</Badge>
      case 'urgent':
        return <Badge variant="outline" className="text-red-600">Urgent</Badge>
      default:
        return <Badge variant="outline">{priority}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading follow-ups...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
          <p className="mt-2 text-red-600">Error loading follow-ups: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Follow-ups</h1>
          <p className="text-gray-600">Manage member follow-ups and pastoral care</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Follow-up
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Follow-up</DialogTitle>
              <DialogDescription>
                Create a new follow-up task for member engagement
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="memberId">Member ID *</Label>
                  <Input
                    id="memberId"
                    value={newFollowUp.memberId || ""}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, memberId: e.target.value })}
                    placeholder="Enter member ID"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignedTo">Assigned To *</Label>
                  <Input
                    id="assignedTo"
                    value={newFollowUp.assignedTo || ""}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, assignedTo: e.target.value })}
                    placeholder="Enter assigned person"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={newFollowUp.type || "call"}
                    onValueChange={(value) => setNewFollowUp({ ...newFollowUp, type: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="visit">Visit</SelectItem>
                      <SelectItem value="call">Call</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="prayer">Prayer</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newFollowUp.priority || "medium"}
                    onValueChange={(value) => setNewFollowUp({ ...newFollowUp, priority: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={newFollowUp.dueDate || ""}
                  onChange={(e) => setNewFollowUp({ ...newFollowUp, dueDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={newFollowUp.description || ""}
                  onChange={(e) => setNewFollowUp({ ...newFollowUp, description: e.target.value })}
                  placeholder="Enter follow-up description"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newFollowUp.notes || ""}
                  onChange={(e) => setNewFollowUp({ ...newFollowUp, notes: e.target.value })}
                  placeholder="Enter additional notes"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddFollowUp}>
                Create Follow-up
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingFollowUps}</div>
            <p className="text-xs text-muted-foreground">Awaiting action</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgressFollowUps.length}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedFollowUps}</div>
            <p className="text-xs text-muted-foreground">Finished this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{urgentFollowUps}</div>
            <p className="text-xs text-muted-foreground">Requires immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Follow-ups Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Follow-ups</CardTitle>
          <CardDescription>
            Manage and track all member follow-ups
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({followUps.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({pendingFollowUps})</TabsTrigger>
              <TabsTrigger value="in_progress">In Progress ({inProgressFollowUps.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completedFollowUps})</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {followUps.map((followUp) => (
                      <TableRow key={followUp.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-medium">{followUp.memberId}</div>
                              <div className="text-sm text-gray-500">ID: {followUp.memberId}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(followUp.type)}
                            <span className="capitalize">{followUp.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getPriorityBadge(followUp.priority)}</TableCell>
                        <TableCell>{getStatusBadge(followUp.status)}</TableCell>
                        <TableCell>{followUp.assignedTo}</TableCell>
                        <TableCell>{new Date(followUp.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell className="max-w-xs truncate">{followUp.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Select
                              value={followUp.status}
                              onValueChange={(value) => handleStatusChange(followUp.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteFollowUp(followUp.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="pending" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {followUps.filter(f => f.status === "pending").map((followUp) => (
                      <TableRow key={followUp.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-medium">{followUp.memberId}</div>
                              <div className="text-sm text-gray-500">ID: {followUp.memberId}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(followUp.type)}
                            <span className="capitalize">{followUp.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getPriorityBadge(followUp.priority)}</TableCell>
                        <TableCell>{followUp.assignedTo}</TableCell>
                        <TableCell>{new Date(followUp.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell className="max-w-xs truncate">{followUp.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Select
                              value={followUp.status}
                              onValueChange={(value) => handleStatusChange(followUp.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteFollowUp(followUp.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="in_progress" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inProgressFollowUps.map((followUp) => (
                      <TableRow key={followUp.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-medium">{followUp.memberId}</div>
                              <div className="text-sm text-gray-500">ID: {followUp.memberId}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(followUp.type)}
                            <span className="capitalize">{followUp.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getPriorityBadge(followUp.priority)}</TableCell>
                        <TableCell>{followUp.assignedTo}</TableCell>
                        <TableCell>{new Date(followUp.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell className="max-w-xs truncate">{followUp.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Select
                              value={followUp.status}
                              onValueChange={(value) => handleStatusChange(followUp.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteFollowUp(followUp.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            <TabsContent value="completed" className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Completed Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {followUps.filter(f => f.status === "completed").map((followUp) => (
                      <TableRow key={followUp.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <div>
                              <div className="font-medium">{followUp.memberId}</div>
                              <div className="text-sm text-gray-500">ID: {followUp.memberId}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {getTypeIcon(followUp.type)}
                            <span className="capitalize">{followUp.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getPriorityBadge(followUp.priority)}</TableCell>
                        <TableCell>{followUp.assignedTo}</TableCell>
                        <TableCell>{followUp.completedDate ? new Date(followUp.completedDate).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell className="max-w-xs truncate">{followUp.description}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Select
                              value={followUp.status}
                              onValueChange={(value) => handleStatusChange(followUp.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteFollowUp(followUp.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}