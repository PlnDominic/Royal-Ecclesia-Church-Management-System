"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Settings, Users, AlertTriangle, CheckCircle, XCircle, Edit } from "lucide-react"
import { useRealtimeAttendance } from "@/lib/hooks/use-realtime-attendance"
import { createClient } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface ServiceCapacityTrackerProps {
  className?: string
}

interface ServiceCapacity {
  id: string
  service_type: string
  capacity: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export function ServiceCapacityTracker({ className }: ServiceCapacityTrackerProps) {
  const { data, loading, error } = useRealtimeAttendance()
  const [capacities, setCapacities] = useState<ServiceCapacity[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editingCapacity, setEditingCapacity] = useState<ServiceCapacity | null>(null)
  const [newCapacity, setNewCapacity] = useState(200)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    fetchCapacities()
  }, [])

  const fetchCapacities = async () => {
    try {
      const { data, error } = await supabase
        .from('service_capacities')
        .select('*')
        .eq('is_active', true)
        .order('service_type')

      if (error) throw error
      setCapacities(data || [])
    } catch (error) {
      console.error('Error fetching capacities:', error)
    }
  }

  const updateCapacity = async (id: string, capacity: number) => {
    try {
      const { error } = await supabase
        .from('service_capacities')
        .update({ capacity, updated_at: new Date().toISOString() })
        .eq('id', id)

      if (error) throw error

      setCapacities(prev => prev.map(cap => 
        cap.id === id ? { ...cap, capacity, updated_at: new Date().toISOString() } : cap
      ))

      toast({
        title: "Capacity updated",
        description: "Service capacity has been updated successfully",
      })
    } catch (error) {
      console.error('Error updating capacity:', error)
      toast({
        title: "Error",
        description: "Failed to update capacity",
        variant: "destructive",
      })
    }
  }

  const getCapacityStatus = (current: number, capacity: number) => {
    const percentage = (current / capacity) * 100
    
    if (percentage >= 100) return { 
      status: "at-capacity", 
      label: "At Capacity", 
      color: "text-red-500",
      bgColor: "bg-red-50 border-red-200",
      icon: XCircle
    }
    if (percentage >= 90) return { 
      status: "nearly-full", 
      label: "Nearly Full", 
      color: "text-orange-500",
      bgColor: "bg-orange-50 border-orange-200",
      icon: AlertTriangle
    }
    if (percentage >= 75) return { 
      status: "high", 
      label: "High", 
      color: "text-yellow-500",
      bgColor: "bg-yellow-50 border-yellow-200",
      icon: AlertTriangle
    }
    return { 
      status: "good", 
      label: "Good", 
      color: "text-green-500",
      bgColor: "bg-green-50 border-green-200",
      icon: CheckCircle
    }
  }

  const getServiceTypeLabel = (serviceType: string) => {
    const labels: Record<string, string> = {
      'SUNDAY_SERVICE': 'Sunday Service',
      'SUNDAY_MORNING': 'Sunday Morning',
      'SUNDAY_EVENING': 'Sunday Evening',
      'WEDNESDAY_PRAYER': 'Wednesday Prayer',
      'BIBLE_STUDY': 'Bible Study',
      'SPECIAL_EVENT': 'Special Event',
      'OTHER': 'Other'
    }
    return labels[serviceType] || serviceType.replace('_', ' ')
  }

  const currentServiceCapacity = capacities.find(cap => 
    cap.service_type === data.attendanceByService[0]?.service?.toUpperCase().replace(' ', '_')
  )?.capacity || 200

  const currentPercentage = (data.currentAttendance / currentServiceCapacity) * 100
  const currentStatus = getCapacityStatus(data.currentAttendance, currentServiceCapacity)

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <Users className="h-6 w-6 animate-pulse mx-auto mb-2" />
              <p className="text-muted-foreground">Loading capacity data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Service Capacity
            </CardTitle>
            <CardDescription>
              Monitor service capacity and attendance limits
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Manage
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Manage Service Capacities</DialogTitle>
                <DialogDescription>
                  Set capacity limits for different service types
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {capacities.map((capacity) => (
                  <div key={capacity.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{getServiceTypeLabel(capacity.service_type)}</div>
                      <div className="text-sm text-muted-foreground">
                        Current: {capacity.capacity} people
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        max="1000"
                        value={capacity.capacity}
                        onChange={(e) => setCapacities(prev => prev.map(cap => 
                          cap.id === capacity.id ? { ...cap, capacity: parseInt(e.target.value) || 0 } : cap
                        ))}
                        className="w-20"
                      />
                      <Button
                        size="sm"
                        onClick={() => updateCapacity(capacity.id, capacity.capacity)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button onClick={() => setIsDialogOpen(false)}>
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Service Status */}
        <div className={cn("p-4 rounded-lg border", currentStatus.bgColor)}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <currentStatus.icon className={cn("h-5 w-5", currentStatus.color)} />
              <span className="font-medium">Current Service</span>
            </div>
            <Badge variant="outline">{currentStatus.label}</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">
            <span className={currentStatus.color}>
              {data.currentAttendance}
            </span>
            <span className="text-muted-foreground ml-2">
              / {currentServiceCapacity}
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            {currentPercentage.toFixed(1)}% capacity used
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
            <div
              className={cn(
                "h-2 rounded-full transition-all duration-500",
                currentStatus.status === "at-capacity" ? "bg-red-500" :
                currentStatus.status === "nearly-full" ? "bg-orange-500" :
                currentStatus.status === "high" ? "bg-yellow-500" : "bg-green-500"
              )}
              style={{ width: `${Math.min(currentPercentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Capacity Alerts */}
        {currentPercentage >= 90 && (
          <Alert className={cn(
            currentPercentage >= 100 ? "border-red-200 bg-red-50" : "border-orange-200 bg-orange-50"
          )}>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {currentPercentage >= 100 
                ? "Service is at full capacity! Consider overflow seating or additional services."
                : "Service is nearly full. Consider preparing overflow seating."
              }
            </AlertDescription>
          </Alert>
        )}

        {/* All Services Overview */}
        <div className="space-y-3">
          <h4 className="font-medium">All Services</h4>
          <div className="space-y-2">
            {capacities.map((capacity) => {
              const serviceAttendance = data.attendanceByService.find(s => 
                s.service.toUpperCase().replace(' ', '_') === capacity.service_type
              )?.count || 0
              const percentage = (serviceAttendance / capacity.capacity) * 100
              const status = getCapacityStatus(serviceAttendance, capacity.capacity)
              
              return (
                <div key={capacity.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <status.icon className={cn("h-4 w-4", status.color)} />
                    <div>
                      <div className="font-medium">{getServiceTypeLabel(capacity.service_type)}</div>
                      <div className="text-sm text-muted-foreground">
                        {serviceAttendance} / {capacity.capacity} people
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className={status.color}>
                      {status.label}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      {percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Capacity Statistics */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {capacities.reduce((sum, cap) => sum + cap.capacity, 0)}
            </div>
            <div className="text-xs text-muted-foreground">Total Capacity</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {capacities.filter(cap => {
                const serviceAttendance = data.attendanceByService.find(s => 
                  s.service.toUpperCase().replace(' ', '_') === cap.service_type
                )?.count || 0
                return serviceAttendance < cap.capacity
              }).length}
            </div>
            <div className="text-xs text-muted-foreground">Available Services</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}






















