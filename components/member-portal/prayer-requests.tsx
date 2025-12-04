"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Heart, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Eye,
  Edit,
  Trash2
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface PrayerRequest {
  id: string
  title: string
  description: string
  category: string
  priority: string
  status: string
  is_anonymous: boolean
  created_at: string
  updated_at: string
  response?: string
  responded_at?: string
}

interface PrayerRequestsProps {
  memberId: string
}

export function PrayerRequests({ memberId }: PrayerRequestsProps) {
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingRequest, setEditingRequest] = useState<PrayerRequest | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium",
    is_anonymous: false
  })

  const supabase = createClient()

  useEffect(() => {
    fetchPrayerRequests()
  }, [])

  const fetchPrayerRequests = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('prayer_requests')
        .select('*')
        .eq('member_id', memberId)
        .order('created_at', { ascending: false })

      if (error) throw error

      setPrayerRequests(data || [])
    } catch (error) {
      console.error('Error fetching prayer requests:', error)
      toast({
        title: "Error",
        description: "Failed to load prayer requests",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.description) {
      toast({
        title: "Validation Error",
        description: "Title and description are required",
        variant: "destructive",
      })
      return
    }

    try {
      if (editingRequest) {
        // Update existing request
        const { error } = await supabase
          .from('prayer_requests')
          .update({
            title: formData.title,
            description: formData.description,
            category: formData.category,
            priority: formData.priority,
            is_anonymous: formData.is_anonymous,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingRequest.id)

        if (error) throw error

        toast({
          title: "Prayer Request Updated",
          description: "Your prayer request has been updated successfully",
        })
      } else {
        // Create new request
        const { error } = await supabase
          .from('prayer_requests')
          .insert({
            member_id: memberId,
            title: formData.title,
            description: formData.description,
            category: formData.category,
            priority: formData.priority,
            is_anonymous: formData.is_anonymous,
            status: 'pending'
          })

        if (error) throw error

        toast({
          title: "Prayer Request Submitted",
          description: "Your prayer request has been submitted successfully",
        })
      }

      // Reset form and close dialog
      setFormData({
        title: "",
        description: "",
        category: "",
        priority: "medium",
        is_anonymous: false
      })
      setEditingRequest(null)
      setIsDialogOpen(false)
      await fetchPrayerRequests()

    } catch (error) {
      console.error('Error submitting prayer request:', error)
      toast({
        title: "Error",
        description: "Failed to submit prayer request",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (request: PrayerRequest) => {
    setEditingRequest(request)
    setFormData({
      title: request.title,
      description: request.description,
      category: request.category,
      priority: request.priority,
      is_anonymous: request.is_anonymous
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (requestId: string) => {
    if (!confirm("Are you sure you want to delete this prayer request?")) return

    try {
      const { error } = await supabase
        .from('prayer_requests')
        .delete()
        .eq('id', requestId)

      if (error) throw error

      toast({
        title: "Prayer Request Deleted",
        description: "Your prayer request has been deleted",
      })

      await fetchPrayerRequests()
    } catch (error) {
      console.error('Error deleting prayer request:', error)
      toast({
        title: "Error",
        description: "Failed to delete prayer request",
        variant: "destructive",
      })
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'answered': return 'bg-green-100 text-green-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading prayer requests...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Prayer Requests
              </CardTitle>
              <CardDescription>
                Submit and manage your prayer requests
              </CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingRequest(null)
                  setFormData({
                    title: "",
                    description: "",
                    category: "",
                    priority: "medium",
                    is_anonymous: false
                  })
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Request
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingRequest ? 'Edit Prayer Request' : 'Submit Prayer Request'}
                  </DialogTitle>
                  <DialogDescription>
                    Share your prayer needs with the church community
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Brief title for your prayer request"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe your prayer request in detail"
                      rows={4}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="health">Health</SelectItem>
                          <SelectItem value="family">Family</SelectItem>
                          <SelectItem value="work">Work/Career</SelectItem>
                          <SelectItem value="financial">Financial</SelectItem>
                          <SelectItem value="spiritual">Spiritual Growth</SelectItem>
                          <SelectItem value="relationships">Relationships</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select
                        value={formData.priority}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="is_anonymous"
                      checked={formData.is_anonymous}
                      onChange={(e) => setFormData(prev => ({ ...prev, is_anonymous: e.target.checked }))}
                      className="rounded"
                    />
                    <Label htmlFor="is_anonymous">Submit anonymously</Label>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingRequest ? 'Update Request' : 'Submit Request'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {prayerRequests.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Prayer Requests</h3>
              <p className="text-muted-foreground mb-4">
                You haven't submitted any prayer requests yet
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Submit Your First Request
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {prayerRequests.map((request) => (
                <div
                  key={request.id}
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{request.title}</h3>
                        <Badge className={cn("text-xs", getPriorityColor(request.priority))}>
                          {request.priority}
                        </Badge>
                        <Badge className={cn("text-xs", getStatusColor(request.status))}>
                          {request.status.replace('_', ' ')}
                        </Badge>
                        {request.is_anonymous && (
                          <Badge variant="outline" className="text-xs">
                            Anonymous
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground text-sm mb-2">
                        {request.description}
                      </p>
                      {request.category && (
                        <p className="text-sm text-muted-foreground">
                          Category: <span className="capitalize">{request.category}</span>
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(request)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(request.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDate(request.created_at)}
                      </span>
                      {request.updated_at !== request.created_at && (
                        <span>Updated: {formatDate(request.updated_at)}</span>
                      )}
                    </div>
                  </div>

                  {request.response && (
                    <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-sm">Response from Church</span>
                        {request.responded_at && (
                          <span className="text-xs text-muted-foreground">
                            {formatDate(request.responded_at)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm">{request.response}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}






















