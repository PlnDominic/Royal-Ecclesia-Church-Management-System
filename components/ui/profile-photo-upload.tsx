"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Camera, Upload, X, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"

interface ProfilePhotoUploadProps {
  currentPhotoUrl?: string
  currentPhotoAlt?: string
  memberName: string
  onPhotoUpdate: (photoUrl: string, photoAlt: string) => void
  disabled?: boolean
}

export function ProfilePhotoUpload({
  currentPhotoUrl,
  currentPhotoAlt,
  memberName,
  onPhotoUpdate,
  disabled = false
}: ProfilePhotoUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()
  const bucket = process.env.NEXT_PUBLIC_SUPABASE_PROFILE_PHOTO_BUCKET ?? "member-photos"

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPG, PNG, GIF, etc.)",
        variant: "destructive",
      })
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive",
      })
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    // Upload to Supabase Storage
    await uploadPhoto(file)
  }

  const uploadPhoto = async (file: File) => {
    try {
      setIsUploading(true)

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `profile-photos/${fileName}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        throw error
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath)

      // Update profile with new photo
      onPhotoUpdate(publicUrl, `${memberName} profile photo`)
      
      toast({
        title: "Photo updated",
        description: "Profile photo has been updated successfully",
      })

    } catch (error) {
      console.error('Error uploading photo:', error)
      toast({
        title: "Upload failed",
        description: "Failed to upload profile photo. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      setPreviewUrl(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removePhoto = async () => {
    try {
      if (currentPhotoUrl) {
        // Extract file path from URL
        const urlParts = currentPhotoUrl.split('/')
        const fileName = urlParts[urlParts.length - 1]
        const filePath = `profile-photos/${fileName}`

        // Delete from storage
        await supabase.storage
          .from(bucket)
          .remove([filePath])
      }

      onPhotoUpdate('', '')
      
      toast({
        title: "Photo removed",
        description: "Profile photo has been removed",
      })

    } catch (error) {
      console.error('Error removing photo:', error)
      toast({
        title: "Remove failed",
        description: "Failed to remove profile photo. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const displayUrl = previewUrl || currentPhotoUrl
  const displayAlt = currentPhotoAlt || `${memberName} profile photo`

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="p-6">
        <div className="flex flex-col items-center space-y-4">
          {/* Avatar Display */}
          <div className="relative">
            <Avatar className="h-24 w-24">
              <AvatarImage src={displayUrl} alt={displayAlt} />
              <AvatarFallback className="text-lg">
                {getInitials(memberName)}
              </AvatarFallback>
            </Avatar>
            
            {/* Upload Overlay */}
            {!disabled && (
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* Member Name */}
          <div className="text-center">
            <h3 className="font-medium">{memberName}</h3>
            <p className="text-sm text-muted-foreground">Profile Photo</p>
          </div>

          {/* Action Buttons */}
          {!disabled && (
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <Upload className="h-4 w-4 mr-2" />
                {currentPhotoUrl ? 'Change' : 'Upload'}
              </Button>
              
              {currentPhotoUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={removePhoto}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              )}
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || isUploading}
          />

          {/* Upload Guidelines */}
          <div className="text-xs text-muted-foreground text-center">
            <p>JPG, PNG, or GIF</p>
            <p>Max 5MB</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}






















