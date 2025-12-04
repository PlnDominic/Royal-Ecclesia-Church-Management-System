"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, User, CalendarDays, MessageSquare, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AbsentMembersPage() {
  const absentMembers = [
    { id: "1", name: "Alice Johnson", lastAttendance: "2024-08-25", consecutiveAbsences: 3, priority: "High", assignedTo: "Pastor Mike", status: "New Alert" },
    { id: "2", name: "Bob Williams", lastAttendance: "2024-08-18", consecutiveAbsences: 4, priority: "Urgent", assignedTo: "Sarah L.", status: "Contacted" },
    { id: "3", name: "Charlie Davis", lastAttendance: "2024-08-11", consecutiveAbsences: 5, priority: "Urgent", assignedTo: "Deacon John", status: "In Progress" },
    { id: "4", name: "Diana Miller", lastAttendance: "2024-09-01", consecutiveAbsences: 2, priority: "Low", assignedTo: "N/A", status: "Monitoring" },
  ]

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "Urgent": return "destructive";
      case "High": return "default";
      case "Medium": return "secondary";
      case "Low": return "outline";
      default: return "secondary";
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "New Alert": return "destructive";
      case "Contacted": return "default";
      case "In Progress": return "secondary";
      case "Resolved": return "success";
      default: return "outline";
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Absent Member Alerts</h1>
          <p className="text-muted-foreground">Track and follow up with members absent for 3+ consecutive Sundays</p>
        </div>
        <Button>
          <MessageSquare className="mr-2 h-4 w-4" />
          Create Follow-up
        </Button>
      </div>

      {/* Alert Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">New Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Requiring immediate attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">Follow-ups ongoing</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Contacted</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">Awaiting response</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Resolved This Month</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Members re-engaged</p>
          </CardContent>
        </Card>
      </div>

      {/* Absent Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Absent Members List</CardTitle>
          <CardDescription>Members who have missed 3 or more consecutive Sundays.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="new-alerts">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="new-alerts">New Alerts</TabsTrigger>
              <TabsTrigger value="in-progress">In Progress</TabsTrigger>
              <TabsTrigger value="contacted">Contacted</TabsTrigger>
              <TabsTrigger value="resolved">Resolved</TabsTrigger>
            </TabsList>
            <TabsContent value="new-alerts" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member Name</TableHead>
                    <TableHead>Last Attendance</TableHead>
                    <TableHead>Absences</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {absentMembers.filter(m => m.status === "New Alert").map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.lastAttendance}</TableCell>
                      <TableCell>{member.consecutiveAbsences} weeks</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityBadgeVariant(member.priority)}>
                          {member.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>{member.assignedTo}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(member.status)}>
                          {member.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="in-progress" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member Name</TableHead>
                    <TableHead>Last Attendance</TableHead>
                    <TableHead>Absences</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {absentMembers.filter(m => m.status === "In Progress").map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.lastAttendance}</TableCell>
                      <TableCell>{member.consecutiveAbsences} weeks</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityBadgeVariant(member.priority)}>
                          {member.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>{member.assignedTo}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(member.status)}>
                          {member.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="contacted" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member Name</TableHead>
                    <TableHead>Last Attendance</TableHead>
                    <TableHead>Absences</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {absentMembers.filter(m => m.status === "Contacted").map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.lastAttendance}</TableCell>
                      <TableCell>{member.consecutiveAbsences} weeks</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityBadgeVariant(member.priority)}>
                          {member.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>{member.assignedTo}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(member.status)}>
                          {member.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="resolved" className="mt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member Name</TableHead>
                    <TableHead>Last Attendance</TableHead>
                    <TableHead>Absences</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {absentMembers.filter(m => m.status === "Resolved").map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.lastAttendance}</TableCell>
                      <TableCell>{member.consecutiveAbsences} weeks</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityBadgeVariant(member.priority)}>
                          {member.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>{member.assignedTo}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(member.status)}>
                          {member.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}