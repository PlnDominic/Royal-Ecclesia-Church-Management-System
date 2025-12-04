"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Church, Calendar, User } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"
import type { MemberMinistry, Ministry } from "@/lib/types"

interface MinistryInvolvementProps {
  memberId: string
  memberName: string
  involvements?: MemberMinistry[]
  onInvolvementsUpdate: (involvements: MemberMinistry[]) => void
}

export function MinistryInvolvement({ 
  memberId, 
  memberName, 
  involvements = [], 
  onInvolvementsUpdate 
}: MinistryInvolvementProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [editingInvolvement, setEditingInvolvement] = useState<MemberMinistry | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [availableMinistries, setAvailableMinistries] = useState<Ministry[]>([])
  const [formData, setFormData] = useState({
    ministryId: "",
    role: "",
    startDate: "",
    endDate: "",
    isActive: true,
    notes: ""
  })

  const supabase = createClient()

  // Fetch available ministries
  useEffect(() => {
    fetchMinistries()
  }, [])

  const fetchMinistries = async () => {
    try {
      const { data, error } = await supabase
        .from('ministries')
        .select('*')
        .eq('is_active', true)
        .order('name')

      if (error) throw error
      setAvailableMinistries(data || [])
    } catch (error) {
      console.error('Error fetching ministries:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.ministryId || !formData.role) return

    try {
      setIsLoading(true)

      const involvementData = {
        ministry_id: formData.ministryId,
        role: formData.role,
        start_date: formData.startDate || null,
        end_date: formData.endDate || null,
        is_active: formData.isActive,
        notes: formData.notes || null,
        updated_at: new Date().toISOString()
      }

      if (editingInvolvement) {
        // Update existing involvement
        const { error } = await supabase
          .from('member_ministries')
          .update(involvementData)
          .eq('id', editingInvolvement.id)

        if (error) throw error

        // Update local state
        const updatedInvolvements = involvements.map(inv =>
          inv.id === editingInvolvement.id
            ? { ...inv, ...formData, ministryId: formData.ministryId }
            : inv
        )
        onInvolvementsUpdate(updatedInvolvements)

        toast({
          title: "Ministry involvement updated",
          description: "Ministry involvement has been updated successfully",
        })
      } else {
        // Create new involvement
        const { data, error } = await supabase
          .from('member_ministries')
          .insert({
            member_id: memberId,
            ...involvementData
          })
          .select(`
            *,
            ministry:ministries!member_ministries_ministry_id_fkey(
              id,
              name,
              description
            )
          `)
          .single()

        if (error) throw error

        // Update local state
        onInvolvementsUpdate([...involvements, data])
        toast({
          title: "Ministry involvement added",
          description: "Ministry involvement has been added successfully",
        })
      }

      // Reset form
      setFormData({ ministryId: "", role: "", startDate: "", endDate: "", isActive: true, notes: "" })
      setEditingInvolvement(null)
      setIsOpen(false)

    } catch (error) {
      console.error('Error saving involvement:', error)
      toast({
        title: "Error",
        description: "Failed to save ministry involvement. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (involvement: MemberMinistry) => {
    setEditingInvolvement(involvement)
    setFormData({
      ministryId: involvement.ministryId,
      role: involvement.role,
      startDate: involvement.startDate ? new Date(involvement.startDate).toISOString().split('T')[0] : "",
      endDate: involvement.endDate ? new Date(involvement.endDate).toISOString().split('T')[0] : "",
      isActive: involvement.isActive,
      notes: involvement.notes || ""
    })
    setIsOpen(true)
  }

  const handleDelete = async (involvementId: string) => {
    if (!confirm("Are you sure you want to delete this ministry involvement?")) return

    try {
      const { error } = await supabase
        .from('member_ministries')
        .delete()
        .eq('id', involvementId)

      if (error) throw error

      // Update local state
      const updatedInvolvements = involvements.filter(inv => inv.id !== involvementId)
      onInvolvementsUpdate(updatedInvolvements)

      toast({
        title: "Involvement deleted",
        description: "Ministry involvement has been deleted successfully",
      })

    } catch (error) {
      console.error('Error deleting involvement:', error)
      toast({
        title: "Error",
        description: "Failed to delete ministry involvement. Please try again.",
        variant: "destructive",
      })
    }
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString()
  }

  const getStatusBadge = (isActive: boolean, endDate?: Date | string) => {
    if (!isActive) {
      return <Badge variant="secondary">Inactive</Badge>
    }
    if (endDate && new Date(endDate) < new Date()) {
      return <Badge variant="outline">Completed</Badge>
    }
    return <Badge variant="default">Active</Badge>
  }

  const filteredInvolvements = involvements.filter(inv =>
    inv.ministry?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.role.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Church className="h-5 w-5" />
              Ministry Involvement
            </CardTitle>
            <CardDescription>
              Track {memberName}'s involvement in church ministries
            </CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Involvement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingInvolvement ? "Edit Ministry Involvement" : "Add Ministry Involvement"}
                </DialogTitle>
                <DialogDescription>
                  {editingInvolvement 
                    ? "Update the ministry involvement details."
                    : "Add a new ministry involvement for this member."
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ministry">Ministry</Label>
                  <Select
                    value={formData.ministryId}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, ministryId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a ministry" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableMinistries.map(ministry => (
                        <SelectItem key={ministry.id} value={ministry.id}>
                          {ministry.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input
                    id="role"
                    placeholder="e.g., Leader, Member, Volunteer"
                    value={formData.role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End Date (Optional)</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="rounded"
                  />
                  <Label htmlFor="isActive">Currently Active</Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional notes about this involvement..."
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsOpen(false)
                      setEditingInvolvement(null)
                      setFormData({ ministryId: "", role: "", startDate: "", endDate: "", isActive: true, notes: "" })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading || !formData.ministryId || !formData.role}>
                    {isLoading ? "Saving..." : editingInvolvement ? "Update" : "Add"} Involvement
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {involvements.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search ministries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            <div className="space-y-3">
              {filteredInvolvements.map((involvement) => (
                <div
                  key={involvement.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">
                      <Church className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="font-medium">
                        {involvement.ministry?.name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {involvement.role}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {involvement.startDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Started: {formatDate(involvement.startDate)}
                          </span>
                        )}
                        {involvement.endDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Ended: {formatDate(involvement.endDate)}
                          </span>
                        )}
                      </div>
                      {involvement.notes && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {involvement.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(involvement.isActive, involvement.endDate)}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(involvement)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(involvement.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {involvements.length === 0 && (
          <div className="text-center py-8">
            <Church className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Ministry Involvement</h3>
            <p className="text-muted-foreground mb-4">
              Track this member's involvement in church ministries and their roles.
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Involvement
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}






















