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
import { Plus, DollarSign, TrendingUp, Users, Calendar, Download, Filter, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useGiving, type Donation } from "@/lib/hooks/use-giving"

export default function GivingPage() {
  const { donations, loading, error, addDonation, updateDonation, deleteDonation } = useGiving()

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newDonation, setNewDonation] = useState<Partial<Donation>>({
    donorName: "",
    amount: 0,
    type: "tithe",
    method: "cash",
    status: "completed"
  })

  const totalDonations = donations.reduce((sum, donation) => sum + donation.amount, 0)
  const thisMonthDonations = donations
    .filter(d => new Date(d.date).getMonth() === new Date().getMonth())
    .reduce((sum, donation) => sum + donation.amount, 0)
  const averageDonation = donations.length > 0 ? totalDonations / donations.length : 0

  const handleAddDonation = async () => {
    if (!newDonation.donorName || !newDonation.amount) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const result = await addDonation({
      donorName: newDonation.donorName!,
      amount: newDonation.amount!,
      type: newDonation.type!,
      method: newDonation.method!,
      date: new Date().toISOString().split('T')[0],
      status: newDonation.status!,
      notes: newDonation.notes
    })

    if (result.success) {
      setNewDonation({
        donorName: "",
        amount: 0,
        type: "tithe",
        method: "cash",
        status: "completed"
      })
      setIsAddDialogOpen(false)
      toast({
        title: "Success",
        description: "Donation recorded successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to record donation",
        variant: "destructive",
      })
    }
  }

  const getTypeLabel = (type: string) => {
    const labels = {
      tithe: "Tithe",
      offering: "Offering",
      building: "Building Fund",
      mission: "Mission",
      other: "Other"
    }
    return labels[type as keyof typeof labels] || type
  }

  const getMethodLabel = (method: string) => {
    const labels = {
      cash: "Cash",
      check: "Check",
      online: "Online",
      bank_transfer: "Bank Transfer"
    }
    return labels[method as keyof typeof labels] || method
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "default",
      pending: "secondary",
      failed: "destructive"
    } as const

    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {(status ? status.charAt(0).toUpperCase() + status.slice(1) : "")}
      </Badge>
    )
  }

  const handleExportReport = () => {
    toast({
      title: "Export Started",
      description: "Generating giving report...",
    })
    // In a real app, this would generate and download a report
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading donations...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500">Error loading donations: {error}</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Giving & Donations</h1>
          <p className="text-muted-foreground">Track and manage church donations and giving</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportReport}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Record Donation
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Record New Donation</DialogTitle>
                <DialogDescription>
                  Add a new donation to the system
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="donor-name">Donor Name *</Label>
                  <Input
                    id="donor-name"
                    value={newDonation.donorName || ""}
                    onChange={(e) => setNewDonation({...newDonation, donorName: e.target.value})}
                    placeholder="Enter donor name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={newDonation.amount || ""}
                    onChange={(e) => setNewDonation({...newDonation, amount: parseFloat(e.target.value) || 0})}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Donation Type</Label>
                  <Select value={newDonation.type} onValueChange={(value) => setNewDonation({...newDonation, type: value as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tithe">Tithe</SelectItem>
                      <SelectItem value="offering">Offering</SelectItem>
                      <SelectItem value="building">Building Fund</SelectItem>
                      <SelectItem value="mission">Mission</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="method">Payment Method</Label>
                  <Select value={newDonation.method} onValueChange={(value) => setNewDonation({...newDonation, method: value as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={newDonation.notes || ""}
                    onChange={(e) => setNewDonation({...newDonation, notes: e.target.value})}
                    placeholder="Additional notes..."
                  />
                </div>
                <Button onClick={handleAddDonation} className="w-full">
                  Record Donation
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Donations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₵{totalDonations.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₵{thisMonthDonations.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Current month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Donation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₵{averageDonation.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Per donation</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Donors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{new Set(donations.map(d => d.donorName)).size}</div>
            <p className="text-xs text-muted-foreground">Unique donors</p>
          </CardContent>
        </Card>
      </div>

      {/* Donations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Donations</CardTitle>
          <CardDescription>Latest donation records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Donor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.map((donation) => (
                  <TableRow key={donation.id}>
                    <TableCell className="font-medium">{donation.donorName}</TableCell>
                    <TableCell>₵{donation.amount.toFixed(2)}</TableCell>
                    <TableCell>{getTypeLabel(donation.type)}</TableCell>
                    <TableCell>{getMethodLabel(donation.method)}</TableCell>
                    <TableCell>{new Date(donation.date).toLocaleDateString()}</TableCell>
                    <TableCell>{getStatusBadge(donation.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
