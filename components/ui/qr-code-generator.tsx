"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { QrCode, Download, Copy, Check } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import QRCodeLib from "qrcode"

interface QRCodeGeneratorProps {
  serviceId?: string
  serviceName?: string
  date?: string
}

export function QRCodeGenerator({ 
  serviceId = "service-001", 
  serviceName = "Sunday Service",
  date = new Date().toISOString().slice(0, 10)
}: QRCodeGeneratorProps) {
  const [qrData, setQrData] = useState("")
  const [qrCodeUrl, setQrCodeUrl] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  // Local, controllable inputs for service name and date (yyyy-MM-dd)
  const [localServiceName, setLocalServiceName] = useState<string>(serviceName)
  const [localDate, setLocalDate] = useState<string>(() => {
    // Normalize incoming date (could be locale string) to yyyy-MM-dd
    try {
      if (!date) return new Date().toISOString().slice(0, 10)
      // If already in yyyy-MM-dd, keep it
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date
      const parsed = new Date(date)
      if (!isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10)
      return new Date().toISOString().slice(0, 10)
    } catch {
      return new Date().toISOString().slice(0, 10)
    }
  })

  const generateQRData = () => {
    // Map service name to service type
    const getServiceType = (name: string) => {
      const lower = name.toLowerCase()
      if (lower.includes("sunday morning")) return "SUNDAY_MORNING"
      if (lower.includes("sunday evening")) return "SUNDAY_EVENING"
      if (lower.includes("sunday")) return "SUNDAY_SERVICE"
      if (lower.includes("wednesday")) return "WEDNESDAY_PRAYER"
      if (lower.includes("bible study")) return "BIBLE_STUDY"
      if (lower.includes("youth")) return "FRIDAY_YOUTH"
      return "SPECIAL_EVENT"
    }

    // Encode as a URL that the scanner can open directly
    const params = new URLSearchParams({
      serviceId,
      serviceName: localServiceName,
      serviceType: getServiceType(localServiceName),
      date: localDate,
    })
    return `${window.location.origin}/attendance/scan?${params.toString()}`
  }

  const generateQRCode = async (data: string) => {
    try {
      setIsGenerating(true)
      const url = await QRCodeLib.toDataURL(data, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
      setQrCodeUrl(url)
    } catch (error) {
      console.error('Error generating QR code:', error)
      toast({
        title: "Error",
        description: "Failed to generate QR code",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleGenerate = async () => {
    const data = generateQRData()
    setQrData(data)
    setIsOpen(true)
    await generateQRCode(data)
  }

  // Regenerate QR code when service name or date changes
  useEffect(() => {
    if (qrData && isOpen) {
      const newData = generateQRData()
      if (newData !== qrData) {
        setQrData(newData)
        generateQRCode(newData)
      }
    }
  }, [localServiceName, localDate])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrData)
      setCopied(true)
      toast({
        title: "Copied!",
        description: "QR code data copied to clipboard",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const handleDownloadQR = () => {
    if (!qrCodeUrl) return
    
    const link = document.createElement('a')
    link.href = qrCodeUrl
    link.download = `attendance-qr-${serviceId}-${date.replace(/\//g, '-')}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast({
      title: "Downloaded!",
      description: "QR code image downloaded successfully",
    })
  }

  const handleDownloadData = () => {
    const blob = new Blob([qrData], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance-qr-data-${serviceId}-${date.replace(/\//g, '-')}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast({
      title: "Downloaded!",
      description: "QR code data downloaded successfully",
    })
  }

  return (
    <>
      <Button variant="outline" onClick={handleGenerate}>
        <QrCode className="mr-2 h-4 w-4" />
        Generate QR Code
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Attendance QR Code</DialogTitle>
            <DialogDescription>
              Generate a QR code for {localServiceName} on {localDate}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="service-name">Service Name</Label>
              <Input
                id="service-name"
                value={localServiceName}
                onChange={(e) => setLocalServiceName(e.target.value)}
                placeholder="Enter service name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="service-date">Date</Label>
              <Input
                id="service-date"
                type="date"
                value={localDate}
                onChange={(e) => setLocalDate(e.target.value)}
              />
            </div>

            {qrData && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                    {isGenerating ? (
                      <div className="w-64 h-64 bg-gray-100 flex items-center justify-center text-sm text-gray-500">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
                          Generating QR Code...
                        </div>
                      </div>
                    ) : qrCodeUrl ? (
                      <img 
                        src={qrCodeUrl} 
                        alt="QR Code" 
                        className="w-64 h-64"
                      />
                    ) : (
                      <div className="w-64 h-64 bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                        QR Code will appear here
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>QR Code URL</Label>
                  <div className="p-2 bg-gray-100 rounded text-xs font-mono break-all max-h-20 overflow-y-auto">
                    {qrData}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Button onClick={handleCopy} variant="outline" className="flex-1">
                    {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                    {copied ? "Copied!" : "Copy Data"}
                  </Button>
                  <Button 
                    onClick={handleDownloadQR} 
                    variant="outline" 
                    className="flex-1"
                    disabled={!qrCodeUrl || isGenerating}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    QR Image
                  </Button>
                  <Button 
                    onClick={handleDownloadData} 
                    variant="outline" 
                    className="flex-1"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Data File
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
