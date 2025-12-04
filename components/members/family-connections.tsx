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
import { Plus, Edit, Trash2, Users, User } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"
import type { FamilyConnection, Member } from "@/lib/types"

interface FamilyConnectionsProps {
  memberId: string
  memberName: string
  connections?: FamilyConnection[]
  onConnectionsUpdate: (connections: FamilyConnection[]) => void
}

const RELATIONSHIP_TYPES = [
  { value: "spouse", label: "Spouse" },
  { value: "parent", label: "Parent" },
  { value: "child", label: "Child" },
  { value: "sibling", label: "Sibling" },
  { value: "guardian", label: "Guardian" },
  { value: "other", label: "Other" }
]

export function FamilyConnections({ 
  memberId, 
  memberName, 
  connections = [], 
  onConnectionsUpdate 
}: FamilyConnectionsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [editingConnection, setEditingConnection] = useState<FamilyConnection | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [availableMembers, setAvailableMembers] = useState<Member[]>([])
  const [formData, setFormData] = useState({
    relatedMemberId: "",
    relationshipType: "",
    notes: ""
  })

  const supabase = createClient()

  // Fetch available members for selection
  useEffect(() => {
    fetchAvailableMembers()
  }, [])

  const fetchAvailableMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email')
        .neq('id', memberId)
        .order('first_name')

      if (error) throw error
      setAvailableMembers(data || [])
    } catch (error) {
      console.error('Error fetching members:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.relatedMemberId || !formData.relationshipType) return

    try {
      setIsLoading(true)

      if (editingConnection) {
        // Update existing connection
        const { error } = await supabase
          .from('family_connections')
          .update({
            related_member_id: formData.relatedMemberId,
            relationship_type: formData.relationshipType,
            notes: formData.notes || null,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingConnection.id)

        if (error) throw error

        // Update local state
        const updatedConnections = connections.map(conn =>
          conn.id === editingConnection.id
            ? { ...conn, ...formData, relatedMemberId: formData.relatedMemberId }
            : conn
        )
        onConnectionsUpdate(updatedConnections)

        toast({
          title: "Connection updated",
          description: "Family connection has been updated successfully",
        })
      } else {
        // Create new connection
        const { data, error } = await supabase
          .from('family_connections')
          .insert({
            member_id: memberId,
            related_member_id: formData.relatedMemberId,
            relationship_type: formData.relationshipType,
            notes: formData.notes || null
          })
          .select(`
            *,
            relatedMember:profiles!family_connections_related_member_id_fkey(
              id,
              first_name,
              last_name,
              email
            )
          `)
          .single()

        if (error) throw error

        // Update local state
        onConnectionsUpdate([...connections, data])
        toast({
          title: "Connection added",
          description: "Family connection has been added successfully",
        })
      }

      // Reset form
      setFormData({ relatedMemberId: "", relationshipType: "", notes: "" })
      setEditingConnection(null)
      setIsOpen(false)

    } catch (error) {
      console.error('Error saving connection:', error)
      toast({
        title: "Error",
        description: "Failed to save family connection. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (connection: FamilyConnection) => {
    setEditingConnection(connection)
    setFormData({
      relatedMemberId: connection.relatedMemberId,
      relationshipType: connection.relationshipType,
      notes: connection.notes || ""
    })
    setIsOpen(true)
  }

  const handleDelete = async (connectionId: string) => {
    if (!confirm("Are you sure you want to delete this family connection?")) return

    try {
      const { error } = await supabase
        .from('family_connections')
        .delete()
        .eq('id', connectionId)

      if (error) throw error

      // Update local state
      const updatedConnections = connections.filter(conn => conn.id !== connectionId)
      onConnectionsUpdate(updatedConnections)

      toast({
        title: "Connection deleted",
        description: "Family connection has been deleted successfully",
      })

    } catch (error) {
      console.error('Error deleting connection:', error)
      toast({
        title: "Error",
        description: "Failed to delete family connection. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getRelationshipLabel = (type: string) => {
    return RELATIONSHIP_TYPES.find(rel => rel.value === type)?.label || type
  }

  const getRelationshipIcon = (type: string) => {
    switch (type) {
      case "spouse":
        return "💕"
      case "parent":
        return "👨‍👩‍👧‍👦"
      case "child":
        return "👶"
      case "sibling":
        return "👫"
      case "guardian":
        return "🛡️"
      default:
        return "👤"
    }
  }

  const filteredConnections = connections.filter(conn =>
    conn.relatedMember?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conn.relatedMember?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getRelationshipLabel(conn.relationshipType).toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Family Connections
            </CardTitle>
            <CardDescription>
              Manage family relationships for {memberName}
            </CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Connection
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingConnection ? "Edit Family Connection" : "Add Family Connection"}
                </DialogTitle>
                <DialogDescription>
                  {editingConnection 
                    ? "Update the family relationship details."
                    : "Add a new family relationship for this member."
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="relatedMember">Related Member</Label>
                  <Select
                    value={formData.relatedMemberId}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, relatedMemberId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a member" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableMembers
                        .filter(member => !connections.some(conn => conn.relatedMemberId === member.id))
                        .map(member => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.first_name} {member.last_name} ({member.email})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="relationshipType">Relationship Type</Label>
                  <Select
                    value={formData.relationshipType}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, relationshipType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship type" />
                    </SelectTrigger>
                    <SelectContent>
                      {RELATIONSHIP_TYPES.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional notes about this relationship..."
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
                      setEditingConnection(null)
                      setFormData({ relatedMemberId: "", relationshipType: "", notes: "" })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading || !formData.relatedMemberId || !formData.relationshipType}>
                    {isLoading ? "Saving..." : editingConnection ? "Update" : "Add"} Connection
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {connections.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search connections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            <div className="space-y-3">
              {filteredConnections.map((connection) => (
                <div
                  key={connection.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">
                      {getRelationshipIcon(connection.relationshipType)}
                    </div>
                    <div>
                      <div className="font-medium">
                        {connection.relatedMember?.firstName} {connection.relatedMember?.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {connection.relatedMember?.email}
                      </div>
                      {connection.notes && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {connection.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">
                      {getRelationshipLabel(connection.relationshipType)}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(connection)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(connection.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {connections.length === 0 && (
          <div className="text-center py-8">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Family Connections</h3>
            <p className="text-muted-foreground mb-4">
              Add family relationships to better understand member connections.
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Connection
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}






















