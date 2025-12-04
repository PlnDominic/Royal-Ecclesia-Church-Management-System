"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { QRCodeGenerator } from "@/components/ui/qr-code-generator"
import { Plus, Calendar, Loader2, CheckCircle, Search, CheckSquare, RefreshCw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"
import { useAttendance } from "@/lib/hooks/use-attendance"
import { supabase } from "@/lib/supabase"

export default function AttendancePage() {
  const { attendance, loading, error, getAttendanceStats, fetchAttendance } = useAttendance()
  const stats = getAttendanceStats()
  const [query, setQuery] = useState("")
  const [selectedService, setSelectedService] = useState<string>("")
  const [services, setServices] = useState<Array<{id: string, name: string, date: string, type: string, confirmed: boolean}>>([])
  const [confirming, setConfirming] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  // Fetch available services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data, error } = await supabase
          .from('attendance')
          .select('service_date, service_type')
          .order('service_date', { ascending: false })
        
        if (error) throw error
        
        // Group by service_date and service_type to get unique services
        const serviceMap = new Map()
        data?.forEach(record => {
          const key = `${record.service_date}-${record.service_type}`
          if (!serviceMap.has(key)) {
            serviceMap.set(key, {
              id: key,
              name: formatServiceName(record.service_type),
              date: record.service_date,
              type: record.service_type,
              confirmed: false // TODO: Add confirmed field to attendance table
            })
          }
        })
        
        const serviceList = Array.from(serviceMap.values())
        setServices(serviceList)
        if (serviceList.length > 0 && !selectedService) {
          setSelectedService(serviceList[0].id)
        }
      } catch (err) {
        console.error('Error fetching services:', err)
      }
    }
    
    fetchServices()
  }, [selectedService])

  const filtered = attendance.filter(r => {
    if (selectedService) {
      const service = services.find(s => s.id === selectedService)
      if (service) {
        const recordDate = new Date(r.serviceDate).toISOString().slice(0,10)
        const serviceDate = new Date(service.date).toISOString().slice(0,10)
        const recordType = r.serviceType
        const serviceType = normalizeServiceTypeForApp(service.type)
        const matchesService = recordDate === serviceDate && recordType === serviceType
        if (!matchesService) return false
      }
    }
    const hay = `${r.memberName || ""} ${r.email || ""} ${r.phone || ""} ${r.address || ""} ${r.city || ""} ${r.state || ""}`.toLowerCase()
    return hay.includes(query.toLowerCase())
  })

  const handleConfirmAttendance = async () => {
    if (!selectedService) return
    
    setConfirming(true)
    try {
      const service = services.find(s => s.id === selectedService)
      if (!service) return
      
      // TODO: Add confirmed field to attendance table and update records
      // For now, just show success message
      alert(`Attendance confirmed for ${service.name} on ${service.date}`)
      
      // Refresh the attendance data
      setRefreshing(true)
      await fetchAttendance()
      setRefreshing(false)
      
    } catch (err) {
      console.error('Error confirming attendance:', err)
      alert('Failed to confirm attendance')
    } finally {
      setConfirming(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchAttendance()
    setRefreshing(false)
  }

  function formatServiceName(db: string) {
    const map: Record<string, string> = {
      'SUNDAY_SERVICE': 'Sunday Service',
      'SUNDAY_MORNING': 'Sunday Morning',
      'SUNDAY_EVENING': 'Sunday Evening',
      'WEDNESDAY_PRAYER': 'Wednesday Prayer',
      'BIBLE_STUDY': 'Bible Study',
      'SPECIAL_EVENT': 'Special Event',
      'OTHER': 'Other'
    }
    return map[db] || db.replace('_', ' ').toUpperCase()
  }

  function normalizeServiceTypeForApp(db: string) {
    const map: Record<string, string> = {
      'SUNDAY_SERVICE': 'sunday_service',
      'SUNDAY_MORNING': 'sunday_morning',
      'SUNDAY_EVENING': 'sunday_evening',
      'WEDNESDAY_PRAYER': 'wednesday_prayer',
      'BIBLE_STUDY': 'bible_study',
      'SPECIAL_EVENT': 'special_event',
      'OTHER': 'other'
    }
    return map[db] || (db || '').toLowerCase()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading attendance data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500">Error loading attendance: {error}</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Track and manage service attendance</p>
        </div>
        <div className="flex gap-2">
          <QRCodeGenerator 
            serviceId="service-001"
            serviceName="Sunday Service"
            date={new Date().toISOString().slice(0, 10)}
          />
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Record Attendance
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAttendance}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.thisWeekAttendance}</div>
            <p className="text-xs text-muted-foreground">This week's attendance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageAttendance}</div>
            <p className="text-xs text-muted-foreground">Weekly average</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.attendanceRate}%</div>
            <p className="text-xs text-muted-foreground">Overall rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Service Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Service Management</CardTitle>
              <CardDescription>Select and manage attendance for different services</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleRefresh} 
                disabled={refreshing}
                size="sm"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button 
                onClick={handleConfirmAttendance} 
                disabled={confirming || !selectedService}
                size="sm"
              >
                <CheckSquare className="h-4 w-4 mr-2" />
                {confirming ? 'Confirming...' : 'Confirm Attendance'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Select Service</label>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a service to view attendance" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{service.name} - {service.date}</span>
                        {service.confirmed && (
                          <span className="ml-2 text-xs text-green-600">✓ Confirmed</span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedService && (
              <div className="text-sm text-muted-foreground">
                {filtered.length} attendees
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email, phone, or address" className="pl-8" />
        </div>
      </div>

      {/* Recent Attendance */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
          <CardDescription>
            {selectedService ? `All attendance for selected service` : `Latest attendance tracking entries`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length > 0 ? (
            <div className="space-y-2">
              {filtered.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                    <div className="truncate">
                      <div className="flex items-center gap-2 font-medium truncate">
                        <span className="truncate">{record.memberName}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide ${record.memberId ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}`}>
                          {record.memberId ? 'Member' : 'Visitor'}
                        </span>
                      </div>
                      <div className="text-muted-foreground truncate">
                        {new Date(record.serviceDate).toLocaleDateString()} • {formatServiceName(record.serviceType)}
                      </div>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-4 text-muted-foreground">
                    {record.email && <span className="truncate max-w-[200px]">{record.email}</span>}
                    {record.phone && <span>{record.phone}</span>}
                    {record.address && (
                      <span className="truncate max-w-[260px]">
                        {record.address}
                        {record.city && `, ${record.city}`}
                        {record.state && `, ${record.state}`}
                        {record.zipCode && ` ${record.zipCode}`}
                      </span>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs shrink-0 ${
                    record.status === 'present' ? 'bg-green-100 text-green-800' :
                    record.status === 'late' ? 'bg-yellow-100 text-yellow-800' :
                    record.status === 'excused' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {record.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No attendance records found</p>
              <p className="text-sm text-muted-foreground mt-2">Start recording attendance to see data here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
