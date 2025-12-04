"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Calendar, MapPin, User, Star } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"
import type { SpiritualMilestone } from "@/lib/types"

interface SpiritualMilestonesProps {
  memberId: string
  memberName: string
  milestones?: SpiritualMilestone[]
  onMilestonesUpdate: (milestones: SpiritualMilestone[]) => void
}

const MILESTONE_TYPES = [
  { value: "baptism", label: "Baptism", icon: "💒" },
  { value: "membership", label: "Membership", icon: "👥" },
  { value: "confirmation", label: "Confirmation", icon: "✝️" },
  { value: "marriage", label: "Marriage", icon: "💍" },
  { value: "ordination", label: "Ordination", icon: "⛪" },
  { value: "other", label: "Other", icon: "⭐" }
]

export function SpiritualMilestones({ 
  memberId, 
  memberName, 
  milestones = [], 
  onMilestonesUpdate 
}: SpiritualMilestonesProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<SpiritualMilestone | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [formData, setFormData] = useState({
    milestoneType: "",
    milestoneDate: "",
    location: "",
    officiant: "",
    notes: ""
  })

  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.milestoneType || !formData.milestoneDate) return

    try {
      setIsLoading(true)

      const milestoneData = {
        milestone_type: formData.milestoneType,
        milestone_date: formData.milestoneDate,
        location: formData.location || null,
        officiant: formData.officiant || null,
        notes: formData.notes || null,
        updated_at: new Date().toISOString()
      }

      if (editingMilestone) {
        // Update existing milestone
        const { error } = await supabase
          .from('spiritual_milestones')
          .update(milestoneData)
          .eq('id', editingMilestone.id)

        if (error) throw error

        // Update local state
        const updatedMilestones = milestones.map(milestone =>
          milestone.id === editingMilestone.id
            ? { ...milestone, ...formData, milestoneDate: new Date(formData.milestoneDate) }
            : milestone
        )
        onMilestonesUpdate(updatedMilestones)

        toast({
          title: "Milestone updated",
          description: "Spiritual milestone has been updated successfully",
        })
      } else {
        // Create new milestone
        const { data, error } = await supabase
          .from('spiritual_milestones')
          .insert({
            member_id: memberId,
            ...milestoneData
          })
          .select()
          .single()

        if (error) throw error

        // Update local state
        onMilestonesUpdate([...milestones, data])
        toast({
          title: "Milestone added",
          description: "Spiritual milestone has been added successfully",
        })
      }

      // Reset form
      setFormData({ milestoneType: "", milestoneDate: "", location: "", officiant: "", notes: "" })
      setEditingMilestone(null)
      setIsOpen(false)

    } catch (error) {
      console.error('Error saving milestone:', error)
      toast({
        title: "Error",
        description: "Failed to save spiritual milestone. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (milestone: SpiritualMilestone) => {
    setEditingMilestone(milestone)
    setFormData({
      milestoneType: milestone.milestoneType,
      milestoneDate: new Date(milestone.milestoneDate).toISOString().split('T')[0],
      location: milestone.location || "",
      officiant: milestone.officiant || "",
      notes: milestone.notes || ""
    })
    setIsOpen(true)
  }

  const handleDelete = async (milestoneId: string) => {
    if (!confirm("Are you sure you want to delete this spiritual milestone?")) return

    try {
      const { error } = await supabase
        .from('spiritual_milestones')
        .delete()
        .eq('id', milestoneId)

      if (error) throw error

      // Update local state
      const updatedMilestones = milestones.filter(milestone => milestone.id !== milestoneId)
      onMilestonesUpdate(updatedMilestones)

      toast({
        title: "Milestone deleted",
        description: "Spiritual milestone has been deleted successfully",
      })

    } catch (error) {
      console.error('Error deleting milestone:', error)
      toast({
        title: "Error",
        description: "Failed to delete spiritual milestone. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getMilestoneIcon = (type: string) => {
    return MILESTONE_TYPES.find(mt => mt.value === type)?.icon || "⭐"
  }

  const getMilestoneLabel = (type: string) => {
    return MILESTONE_TYPES.find(mt => mt.value === type)?.label || type
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getYearsAgo = (date: Date | string) => {
    const now = new Date()
    const milestoneDate = new Date(date)
    const diffTime = Math.abs(now.getTime() - milestoneDate.getTime())
    const diffYears = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365))
    return diffYears
  }

  const filteredMilestones = milestones.filter(milestone =>
    getMilestoneLabel(milestone.milestoneType).toLowerCase().includes(searchTerm.toLowerCase()) ||
    milestone.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    milestone.officiant?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Sort milestones by date (most recent first)
  const sortedMilestones = [...filteredMilestones].sort((a, b) => 
    new Date(b.milestoneDate).getTime() - new Date(a.milestoneDate).getTime()
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Spiritual Milestones
            </CardTitle>
            <CardDescription>
              Track important spiritual moments in {memberName}'s journey
            </CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Milestone
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingMilestone ? "Edit Spiritual Milestone" : "Add Spiritual Milestone"}
                </DialogTitle>
                <DialogDescription>
                  {editingMilestone 
                    ? "Update the spiritual milestone details."
                    : "Record an important spiritual moment in this member's journey."
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="milestoneType">Milestone Type</Label>
                  <Select
                    value={formData.milestoneType}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, milestoneType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select milestone type" />
                    </SelectTrigger>
                    <SelectContent>
                      {MILESTONE_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <span>{type.icon}</span>
                            <span>{type.label}</span>
                          </div>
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
                    value={formData.milestoneDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, milestoneDate: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location (Optional)</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="location"
                      placeholder="e.g., Kadosh Royal Ecclesia, Lake Baptism"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="officiant">Officiant (Optional)</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="officiant"
                      placeholder="e.g., Pastor John Smith"
                      value={formData.officiant}
                      onChange={(e) => setFormData(prev => ({ ...prev, officiant: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional details about this milestone..."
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
                      setEditingMilestone(null)
                      setFormData({ milestoneType: "", milestoneDate: "", location: "", officiant: "", notes: "" })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading || !formData.milestoneType || !formData.milestoneDate}>
                    {isLoading ? "Saving..." : editingMilestone ? "Update" : "Add"} Milestone
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {milestones.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search milestones..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            <div className="space-y-3">
              {sortedMilestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">
                      {getMilestoneIcon(milestone.milestoneType)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">
                          {getMilestoneLabel(milestone.milestoneType)}
                        </h4>
                        <Badge variant="outline">
                          {getYearsAgo(milestone.milestoneDate)} years ago
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(milestone.milestoneDate)}
                        </span>
                        {milestone.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {milestone.location}
                          </span>
                        )}
                        {milestone.officiant && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {milestone.officiant}
                          </span>
                        )}
                      </div>
                      {milestone.notes && (
                        <div className="text-sm text-muted-foreground mt-2">
                          {milestone.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(milestone)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(milestone.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {milestones.length === 0 && (
          <div className="text-center py-8">
            <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Spiritual Milestones</h3>
            <p className="text-muted-foreground mb-4">
              Record important spiritual moments like baptism, membership, and other milestones.
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Milestone
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}






















