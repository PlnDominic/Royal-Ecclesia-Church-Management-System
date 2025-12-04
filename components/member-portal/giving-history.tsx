"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  DollarSign, 
  Download, 
  Calendar, 
  TrendingUp, 
  FileText,
  CreditCard,
  Banknote,
  Smartphone
} from "lucide-react"
import { createClient } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface GivingRecord {
  id: string
  amount: number
  currency: string
  category: string
  payment_method: string
  giving_date: string
  notes: string
  is_recurring: boolean
  transaction_reference: string
}

interface GivingHistoryProps {
  memberId: string
}

export function GivingHistory({ memberId }: GivingHistoryProps) {
  const [givingRecords, setGivingRecords] = useState<GivingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState("all")
  const [summary, setSummary] = useState({
    totalAmount: 0,
    totalTransactions: 0,
    averageGiving: 0,
    thisYearTotal: 0,
    thisMonthTotal: 0
  })

  const supabase = createClient()

  useEffect(() => {
    fetchGivingHistory()
  }, [selectedPeriod])

  const fetchGivingHistory = async () => {
    try {
      setLoading(true)
      
      let startDate: string | null = null
      const now = new Date()
      
      switch (selectedPeriod) {
        case "this_month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
          break
        case "this_year":
          startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0]
          break
        case "last_3_months":
          startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1).toISOString().split('T')[0]
          break
        case "last_6_months":
          startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1).toISOString().split('T')[0]
          break
      }

      let query = supabase
        .from('giving')
        .select('*')
        .eq('user_id', memberId)
        .order('giving_date', { ascending: false })

      if (startDate) {
        query = query.gte('giving_date', startDate)
      }

      const { data, error } = await query

      if (error) throw error

      setGivingRecords(data || [])

      // Calculate summary
      const allRecords = data || []
      const totalAmount = allRecords.reduce((sum, record) => sum + (record.amount || 0), 0)
      const totalTransactions = allRecords.length
      const averageGiving = totalTransactions > 0 ? totalAmount / totalTransactions : 0

      // This year total
      const thisYearStart = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0]
      const thisYearTotal = allRecords
        .filter(record => record.giving_date >= thisYearStart)
        .reduce((sum, record) => sum + (record.amount || 0), 0)

      // This month total
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
      const thisMonthTotal = allRecords
        .filter(record => record.giving_date >= thisMonthStart)
        .reduce((sum, record) => sum + (record.amount || 0), 0)

      setSummary({
        totalAmount,
        totalTransactions,
        averageGiving,
        thisYearTotal,
        thisMonthTotal
      })

    } catch (error) {
      console.error('Error fetching giving history:', error)
      toast({
        title: "Error",
        description: "Failed to load giving history",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'card': return <CreditCard className="h-4 w-4" />
      case 'cash': return <Banknote className="h-4 w-4" />
      case 'mobile_money': return <Smartphone className="h-4 w-4" />
      default: return <DollarSign className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'tithe': return 'bg-blue-100 text-blue-800'
      case 'offering': return 'bg-green-100 text-green-800'
      case 'building': return 'bg-purple-100 text-purple-800'
      case 'missions': return 'bg-orange-100 text-orange-800'
      case 'special': return 'bg-pink-100 text-pink-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const generateTaxStatement = () => {
    const currentYear = new Date().getFullYear()
    const yearRecords = givingRecords.filter(record => 
      new Date(record.giving_date).getFullYear() === currentYear
    )
    
    const totalAmount = yearRecords.reduce((sum, record) => sum + (record.amount || 0), 0)
    
    // Create a simple text statement
    const statement = `
KADOSH ROYAL ECCLESIA
TAX STATEMENT FOR ${currentYear}

Member: ${memberId}
Total Contributions: ₵${totalAmount.toLocaleString()}
Number of Contributions: ${yearRecords.length}

Detailed Contributions:
${yearRecords.map(record => 
  `${formatDate(record.giving_date)} - ${record.category} - ₵${record.amount.toLocaleString()}`
).join('\n')}

This statement is for tax purposes only.
Generated on: ${new Date().toLocaleDateString()}
    `.trim()

    // Create and download file
    const blob = new Blob([statement], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tax-statement-${currentYear}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Tax Statement Downloaded",
      description: `Tax statement for ${currentYear} has been downloaded`,
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading giving history...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Given</p>
                <p className="text-2xl font-bold">₵{summary.totalAmount.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Year</p>
                <p className="text-2xl font-bold">₵{summary.thisYearTotal.toLocaleString()}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">₵{summary.thisMonthTotal.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                <p className="text-2xl font-bold">{summary.totalTransactions}</p>
              </div>
              <FileText className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Giving History
              </CardTitle>
              <CardDescription>
                View your giving history and download tax statements
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="this_month">This Month</SelectItem>
                  <SelectItem value="this_year">This Year</SelectItem>
                  <SelectItem value="last_3_months">Last 3 Months</SelectItem>
                  <SelectItem value="last_6_months">Last 6 Months</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={generateTaxStatement} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Tax Statement
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {givingRecords.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Giving Records</h3>
              <p className="text-muted-foreground">
                {selectedPeriod === "all" 
                  ? "You haven't made any contributions yet"
                  : `No contributions found for the selected period`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {givingRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-muted rounded-full">
                      {getPaymentMethodIcon(record.payment_method)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">₵{record.amount.toLocaleString()}</h4>
                        <Badge className={cn("text-xs", getCategoryColor(record.category))}>
                          {record.category}
                        </Badge>
                        {record.is_recurring && (
                          <Badge variant="outline" className="text-xs">
                            Recurring
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{formatDate(record.giving_date)}</span>
                        <span className="capitalize">{record.payment_method.replace('_', ' ')}</span>
                        {record.transaction_reference && (
                          <span>Ref: {record.transaction_reference}</span>
                        )}
                      </div>
                      {record.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{record.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}






















