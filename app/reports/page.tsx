"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Download, Calendar, TrendingUp, Users, DollarSign, BarChart3, PieChart, FileText, Filter, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useReports, type ReportData } from "@/lib/hooks/use-reports"

export default function ReportsPage() {
  const { reports, analytics, loading, error, generateReport, downloadReport } = useReports()
  const [selectedPeriod, setSelectedPeriod] = useState("monthly")
  const [selectedType, setSelectedType] = useState("all")
  const [isGenerating, setIsGenerating] = useState(false)


  const getTypeIcon = (type: string) => {
    const icons = {
      attendance: Users,
      giving: DollarSign,
      members: Users,
      events: Calendar,
      followups: FileText,
      financial: BarChart3
    }
    const Icon = icons[type as keyof typeof icons] || FileText
    return <Icon className="h-4 w-4" />
  }

  const getTypeLabel = (type: string) => {
    const labels = {
      attendance: "Attendance",
      giving: "Giving",
      members: "Members",
      events: "Events",
      followups: "Follow-ups",
      financial: "Financial"
    }
    return labels[type as keyof typeof labels] || type
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      ready: "default",
      generating: "secondary",
      failed: "destructive"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {(status ? status.charAt(0).toUpperCase() + status.slice(1) : "")}
      </Badge>
    )
  }

  const filteredReports = reports.filter(report => {
    const typeMatch = selectedType === "all" || report.type === selectedType
    const periodMatch = selectedPeriod === "all" || report.period === selectedPeriod
    return typeMatch && periodMatch
  })

  const handleGenerateReport = async () => {
    setIsGenerating(true)
    
    try {
      const result = await generateReport(selectedType, selectedPeriod)
      if (result.success) {
        toast({
          title: "Report Generated",
          description: "Your report has been generated successfully",
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to generate report",
          variant: "destructive",
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadReport = async (reportId: string) => {
    const report = reports.find(r => r.id === reportId)
    if (report) {
      const result = await downloadReport(reportId)
      if (result.success) {
        toast({
          title: "Download Started",
          description: `Downloading ${report.title}...`,
        })
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to download report",
          variant: "destructive",
        })
      }
    }
  }

  const handleViewReport = (reportId: string) => {
    const report = reports.find(r => r.id === reportId)
    if (report) {
      toast({
        title: "Opening Report",
        description: `Opening ${report.title}...`,
      })
      // In a real app, this would open the report in a new tab or modal
    }
  }

  const handleExportAll = () => {
    toast({
      title: "Export Started",
      description: "Exporting all reports...",
    })
    // In a real app, this would trigger a bulk export
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading reports and analytics...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500">Error loading reports: {error}</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate and view church reports and analytics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerateReport} disabled={isGenerating}>
            <BarChart3 className="mr-2 h-4 w-4" />
            {isGenerating ? "Generating..." : "Generate Report"}
          </Button>
          <Button variant="outline" onClick={handleExportAll}>
            <Download className="mr-2 h-4 w-4" />
            Export All
          </Button>
        </div>
      </div>

      {/* Quick Analytics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.attendance.total.toLocaleString() || 0}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1" />
              Average: {analytics?.attendance.average || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Giving</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₵{analytics?.giving.total.toLocaleString() || 0}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1" />
              Average: ₵{analytics?.giving.average.toFixed(2) || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.members.total || 0}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Users className="h-3 w-3 mr-1" />
              +{analytics?.members.new || 0} new this month
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.events.total || 0}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 mr-1" />
              {analytics?.events.upcoming || 0} upcoming
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Available Reports */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Available Reports</CardTitle>
                  <CardDescription>View and download generated reports</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="attendance">Attendance</SelectItem>
                      <SelectItem value="giving">Giving</SelectItem>
                      <SelectItem value="members">Members</SelectItem>
                      <SelectItem value="events">Events</SelectItem>
                      <SelectItem value="followups">Follow-ups</SelectItem>
                      <SelectItem value="financial">Financial</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Periods</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredReports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded-lg">
                        {getTypeIcon(report.type)}
                      </div>
                      <div>
                        <div className="font-medium">{report.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {getTypeLabel(report.type)} • {report.period} • {report.size}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Generated: {new Date(report.generatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(report.status)}
                      {report.status === "ready" && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDownloadReport(report.id)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Reports</CardTitle>
              <CardDescription>Generate common reports instantly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport()}>
                <Users className="mr-2 h-4 w-4" />
                Weekly Attendance
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport()}>
                <DollarSign className="mr-2 h-4 w-4 text-yellow-600" />
                Monthly Giving (₵)
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport()}>
                <Calendar className="mr-2 h-4 w-4" />
                Event Summary
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport()}>
                <FileText className="mr-2 h-4 w-4" />
                Member Directory
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => handleGenerateReport()}>
                <BarChart3 className="mr-2 h-4 w-4" />
                Financial Summary
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Templates</CardTitle>
              <CardDescription>Pre-configured report templates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <PieChart className="mr-2 h-4 w-4" />
                Attendance Trends
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4" />
                Growth Analysis
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Member Demographics
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <DollarSign className="mr-2 h-4 w-4 text-yellow-600" />
                Giving Patterns (₵)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Analytics Charts Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Analytics Dashboard</CardTitle>
          <CardDescription>Visual representation of church data</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="attendance" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="giving">Giving</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="events">Events</TabsTrigger>
            </TabsList>
            <TabsContent value="attendance" className="mt-6">
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Attendance Chart</p>
                  <p className="text-sm text-muted-foreground">Chart visualization will be implemented here</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="giving" className="mt-6">
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <PieChart className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Giving Chart</p>
                  <p className="text-sm text-muted-foreground">Chart visualization will be implemented here</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="members" className="mt-6">
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Member Growth Chart</p>
                  <p className="text-sm text-muted-foreground">Chart visualization will be implemented here</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="events" className="mt-6">
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Event Analytics</p>
                  <p className="text-sm text-muted-foreground">Chart visualization will be implemented here</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
