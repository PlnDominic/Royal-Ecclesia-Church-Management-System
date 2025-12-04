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
import { Plus, Edit, Trash2, Star, CheckCircle, XCircle, Users } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"
import type { MemberSkill } from "@/lib/types"

interface SkillsTalentsProps {
  memberId: string
  memberName: string
  skills?: MemberSkill[]
  onSkillsUpdate: (skills: MemberSkill[]) => void
}

const SKILL_CATEGORIES = [
  { value: "music", label: "Music", icon: "🎵" },
  { value: "teaching", label: "Teaching", icon: "📚" },
  { value: "administration", label: "Administration", icon: "📋" },
  { value: "hospitality", label: "Hospitality", icon: "🤝" },
  { value: "technical", label: "Technical", icon: "💻" },
  { value: "outreach", label: "Outreach", icon: "🌍" },
  { value: "children", label: "Children", icon: "👶" },
  { value: "youth", label: "Youth", icon: "👦" },
  { value: "seniors", label: "Seniors", icon: "👴" },
  { value: "other", label: "Other", icon: "⭐" }
]

const PROFICIENCY_LEVELS = [
  { value: "beginner", label: "Beginner", color: "bg-blue-100 text-blue-800" },
  { value: "intermediate", label: "Intermediate", color: "bg-yellow-100 text-yellow-800" },
  { value: "advanced", label: "Advanced", color: "bg-orange-100 text-orange-800" },
  { value: "expert", label: "Expert", color: "bg-green-100 text-green-800" }
]

export function SkillsTalents({ 
  memberId, 
  memberName, 
  skills = [], 
  onSkillsUpdate 
}: SkillsTalentsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [editingSkill, setEditingSkill] = useState<MemberSkill | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [formData, setFormData] = useState({
    skillName: "",
    skillCategory: "",
    proficiencyLevel: "",
    experienceYears: 0,
    isAvailableForMinistry: true,
    notes: ""
  })

  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.skillName || !formData.skillCategory || !formData.proficiencyLevel) return

    try {
      setIsLoading(true)

      const skillData = {
        skill_name: formData.skillName,
        skill_category: formData.skillCategory,
        proficiency_level: formData.proficiencyLevel,
        experience_years: formData.experienceYears,
        is_available_for_ministry: formData.isAvailableForMinistry,
        notes: formData.notes || null,
        updated_at: new Date().toISOString()
      }

      if (editingSkill) {
        // Update existing skill
        const { error } = await supabase
          .from('member_skills')
          .update(skillData)
          .eq('id', editingSkill.id)

        if (error) throw error

        // Update local state
        const updatedSkills = skills.map(skill =>
          skill.id === editingSkill.id
            ? { ...skill, ...formData }
            : skill
        )
        onSkillsUpdate(updatedSkills)

        toast({
          title: "Skill updated",
          description: "Member skill has been updated successfully",
        })
      } else {
        // Create new skill
        const { data, error } = await supabase
          .from('member_skills')
          .insert({
            member_id: memberId,
            ...skillData
          })
          .select()
          .single()

        if (error) throw error

        // Update local state
        onSkillsUpdate([...skills, data])
        toast({
          title: "Skill added",
          description: "Member skill has been added successfully",
        })
      }

      // Reset form
      setFormData({ skillName: "", skillCategory: "", proficiencyLevel: "", experienceYears: 0, isAvailableForMinistry: true, notes: "" })
      setEditingSkill(null)
      setIsOpen(false)

    } catch (error) {
      console.error('Error saving skill:', error)
      toast({
        title: "Error",
        description: "Failed to save member skill. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (skill: MemberSkill) => {
    setEditingSkill(skill)
    setFormData({
      skillName: skill.skillName,
      skillCategory: skill.skillCategory,
      proficiencyLevel: skill.proficiencyLevel,
      experienceYears: skill.experienceYears,
      isAvailableForMinistry: skill.isAvailableForMinistry,
      notes: skill.notes || ""
    })
    setIsOpen(true)
  }

  const handleDelete = async (skillId: string) => {
    if (!confirm("Are you sure you want to delete this skill?")) return

    try {
      const { error } = await supabase
        .from('member_skills')
        .delete()
        .eq('id', skillId)

      if (error) throw error

      // Update local state
      const updatedSkills = skills.filter(skill => skill.id !== skillId)
      onSkillsUpdate(updatedSkills)

      toast({
        title: "Skill deleted",
        description: "Member skill has been deleted successfully",
      })

    } catch (error) {
      console.error('Error deleting skill:', error)
      toast({
        title: "Error",
        description: "Failed to delete member skill. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getCategoryIcon = (category: string) => {
    return SKILL_CATEGORIES.find(cat => cat.value === category)?.icon || "⭐"
  }

  const getCategoryLabel = (category: string) => {
    return SKILL_CATEGORIES.find(cat => cat.value === category)?.label || category
  }

  const getProficiencyBadge = (level: string) => {
    const proficiency = PROFICIENCY_LEVELS.find(p => p.value === level)
    return (
      <Badge className={proficiency?.color || "bg-gray-100 text-gray-800"}>
        {proficiency?.label || level}
      </Badge>
    )
  }

  const filteredSkills = skills.filter(skill => {
    const matchesSearch = skill.skillName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         getCategoryLabel(skill.skillCategory).toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !categoryFilter || skill.skillCategory === categoryFilter
    return matchesSearch && matchesCategory
  })

  // Group skills by category
  const skillsByCategory = filteredSkills.reduce((acc, skill) => {
    const category = skill.skillCategory
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(skill)
    return acc
  }, {} as Record<string, MemberSkill[]>)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Skills & Talents
            </CardTitle>
            <CardDescription>
              Track {memberName}'s skills and talents for ministry placement
            </CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Skill
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingSkill ? "Edit Skill" : "Add Skill"}
                </DialogTitle>
                <DialogDescription>
                  {editingSkill 
                    ? "Update the skill details."
                    : "Add a new skill or talent for this member."
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="skillName">Skill Name</Label>
                  <Input
                    id="skillName"
                    placeholder="e.g., Piano, Public Speaking, Graphic Design"
                    value={formData.skillName}
                    onChange={(e) => setFormData(prev => ({ ...prev, skillName: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="skillCategory">Category</Label>
                  <Select
                    value={formData.skillCategory}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, skillCategory: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select skill category" />
                    </SelectTrigger>
                    <SelectContent>
                      {SKILL_CATEGORIES.map(category => (
                        <SelectItem key={category.value} value={category.value}>
                          <div className="flex items-center gap-2">
                            <span>{category.icon}</span>
                            <span>{category.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proficiencyLevel">Proficiency Level</Label>
                  <Select
                    value={formData.proficiencyLevel}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, proficiencyLevel: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select proficiency level" />
                    </SelectTrigger>
                    <SelectContent>
                      {PROFICIENCY_LEVELS.map(level => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experienceYears">Years of Experience</Label>
                  <Input
                    id="experienceYears"
                    type="number"
                    min="0"
                    max="50"
                    value={formData.experienceYears}
                    onChange={(e) => setFormData(prev => ({ ...prev, experienceYears: parseInt(e.target.value) || 0 }))}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isAvailableForMinistry"
                    checked={formData.isAvailableForMinistry}
                    onChange={(e) => setFormData(prev => ({ ...prev, isAvailableForMinistry: e.target.checked }))}
                    className="rounded"
                  />
                  <Label htmlFor="isAvailableForMinistry">Available for Ministry</Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional details about this skill..."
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
                      setEditingSkill(null)
                      setFormData({ skillName: "", skillCategory: "", proficiencyLevel: "", experienceYears: 0, isAvailableForMinistry: true, notes: "" })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading || !formData.skillName || !formData.skillCategory || !formData.proficiencyLevel}>
                    {isLoading ? "Saving..." : editingSkill ? "Update" : "Add"} Skill
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {skills.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Input
                placeholder="Search skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  {SKILL_CATEGORIES.map(category => (
                    <SelectItem key={category.value} value={category.value}>
                      <div className="flex items-center gap-2">
                        <span>{category.icon}</span>
                        <span>{category.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-6">
              {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
                <div key={category} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getCategoryIcon(category)}</span>
                    <h3 className="text-lg font-medium">{getCategoryLabel(category)}</h3>
                    <Badge variant="outline">{categorySkills.length}</Badge>
                  </div>
                  
                  <div className="grid gap-3">
                    {categorySkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{skill.skillName}</h4>
                              {getProficiencyBadge(skill.proficiencyLevel)}
                              {skill.isAvailableForMinistry ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-gray-400" />
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {skill.experienceYears} years experience
                              {skill.notes && ` • ${skill.notes}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(skill)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(skill.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {skills.length === 0 && (
          <div className="text-center py-8">
            <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Skills Recorded</h3>
            <p className="text-muted-foreground mb-4">
              Track this member's skills and talents to help with ministry placement.
            </p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Skill
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}






















