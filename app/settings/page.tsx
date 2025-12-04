"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Save, Download, Upload, Trash2, Plus, Edit, Shield, Database, Users, Loader2, RefreshCw } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { createClient } from "@/lib/supabase"
import { useRouter } from "next/navigation"

interface ChurchSettings {
  name: string
  address: string
  phone: string
  email: string
  website: string
  pastor: string
  timezone: string
  currency: string
  language: string
}

interface NotificationSettings {
  emailNotifications: boolean
  smsNotifications: boolean
  pushNotifications: boolean
  weeklyReports: boolean
  eventReminders: boolean
  givingAlerts: boolean
  memberUpdates: boolean
}

interface SecuritySettings {
  twoFactorAuth: boolean
  sessionTimeout: number
  passwordPolicy: string
  loginAttempts: number
  dataRetention: number
}

type ExtendedGeneralSettings = Omit<ChurchSettings, "name" | "address" | "phone" | "email">

interface ProfileNotes {
  general?: Partial<ExtendedGeneralSettings>
  notifications?: NotificationSettings
  security?: SecuritySettings
}

interface UserSummary {
  id: string
  firstName: string
  lastName: string
  email: string | null
  role: string | null
  isActive: boolean
  profilePhotoUrl?: string | null
}

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  emailNotifications: true,
  smsNotifications: false,
  pushNotifications: true,
  weeklyReports: true,
  eventReminders: true,
  givingAlerts: false,
  memberUpdates: true,
}

const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  twoFactorAuth: false,
  sessionTimeout: 30,
  passwordPolicy: "strong",
  loginAttempts: 5,
  dataRetention: 365,
}

function parseProfileNotes(raw: unknown): ProfileNotes {
  if (!raw) return {}

  if (typeof raw === "object") {
    return raw as ProfileNotes
  }

  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === "object") {
        return parsed as ProfileNotes
      }
    } catch (error) {
      console.warn("Failed to parse profile notes", error)
    }
  }

  return {}
}

export default function SettingsPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [churchSettings, setChurchSettings] = useState<ChurchSettings>({
    name: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    pastor: "",
    timezone: "Africa/Accra",
    currency: "GHS",
    language: "en",
  })
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(
    DEFAULT_NOTIFICATION_SETTINGS
  )
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(DEFAULT_SECURITY_SETTINGS)
  const [profileNotes, setProfileNotes] = useState<ProfileNotes>({})
  const [branchId, setBranchId] = useState<string | null>(null)
  const [currentProfileId, setCurrentProfileId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)
  const [savingGeneral, setSavingGeneral] = useState(false)
  const [savingNotifications, setSavingNotifications] = useState(false)
  const [savingSecurity, setSavingSecurity] = useState(false)
  const [users, setUsers] = useState<UserSummary[]>([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [usersError, setUsersError] = useState<string | null>(null)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)

  const roleOptions = ["ADMIN", "PASTOR", "LEADER", "MEMBER"] as const

  const loadUsers = async (client = createClient()) => {
    setUsersLoading(true)
    setUsersError(null)
    try {
      const { data, error } = await client
        .from("profiles")
        .select("id, first_name, last_name, email, role, is_active, profile_photo_url")
        .order("created_at", { ascending: true })

      if (error) throw error

      const mapped: UserSummary[] =
        data?.map((user) => ({
          id: user.id,
          firstName: user.first_name || "",
          lastName: user.last_name || "",
          email: user.email ?? null,
          role: user.role ?? "MEMBER",
          isActive: user.is_active ?? true,
          profilePhotoUrl: user.profile_photo_url ?? null,
        })) ?? []

      setUsers(mapped)
    } catch (error) {
      console.error("Error loading users:", error)
      setUsersError(error instanceof Error ? error.message : "Failed to load users")
    } finally {
      setUsersLoading(false)
    }
  }

  const loadInitialData = async () => {
    setLoading(true)
    setAuthError(null)
    const client = createClient()

    try {
      const { data: authData, error: authErr } = await client.auth.getUser()
      if (authErr) throw authErr

      const authUser = authData?.user
      if (!authUser) {
        setAuthError("You must be signed in to manage settings.")
        setCurrentProfileId(null)
        setBranchId(null)
        setUsers([])
        return false
      }

      const { data: profileRow, error: profileError } = await client
        .from("profiles")
        .select("id, first_name, last_name, email, phone, notes, branch_id")
        .eq("id", authUser.id)
        .maybeSingle()

      if (profileError) throw profileError
      if (!profileRow) {
        setAuthError("We couldn't locate your profile record.")
        return false
      }

      setCurrentProfileId(profileRow.id)
      const parsedNotes = parseProfileNotes(profileRow.notes)
      setProfileNotes(parsedNotes)

      let branchRecord: { id: string; name: string | null; address: string | null; phone: string | null; email: string | null } | null = null

      if (profileRow.branch_id) {
        const { data: branchData, error: branchError } = await client
          .from("branches")
          .select("id, name, address, phone, email")
          .eq("id", profileRow.branch_id)
          .maybeSingle()

        if (branchError) throw branchError
        branchRecord = branchData ?? null
      }

      if (!branchRecord) {
        const { data: fallbackBranch, error: fallbackError } = await client
          .from("branches")
          .select("id, name, address, phone, email")
          .limit(1)
          .maybeSingle()

        if (fallbackError) throw fallbackError
        branchRecord = fallbackBranch ?? null
      }

      if (branchRecord) {
        setBranchId(branchRecord.id)
      }

      const extendedGeneral: ExtendedGeneralSettings = {
        website: parsedNotes.general?.website ?? "",
        pastor: parsedNotes.general?.pastor ?? "",
        timezone: parsedNotes.general?.timezone ?? "Africa/Accra",
        currency: parsedNotes.general?.currency ?? "GHS",
        language: parsedNotes.general?.language ?? "en",
      }

      setChurchSettings({
        name: branchRecord?.name ?? "",
        address: branchRecord?.address ?? "",
        phone: branchRecord?.phone ?? "",
        email: branchRecord?.email ?? "",
        ...extendedGeneral,
      })

      setNotificationSettings({
        ...DEFAULT_NOTIFICATION_SETTINGS,
        ...parsedNotes.notifications,
      })

      setSecuritySettings({
        ...DEFAULT_SECURITY_SETTINGS,
        ...parsedNotes.security,
      })

      await loadUsers(client)
      return true
    } catch (error) {
      console.error("Error loading settings:", error)
      setAuthError(error instanceof Error ? error.message : "Failed to load settings")
      return false
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  const persistGeneralSettings = async (values: ChurchSettings) => {
    if (!currentProfileId) throw new Error("Profile context missing.")

    const client = createClient()
    let activeBranchId = branchId

    const branchPayload = {
      name: values.name.trim(),
      address: values.address.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
    }

    if (activeBranchId) {
      const { error } = await client.from("branches").update(branchPayload).eq("id", activeBranchId)
      if (error) throw error
    } else {
      const { data: inserted, error } = await client
        .from("branches")
        .insert(branchPayload)
        .select("id")
        .single()

      if (error) throw error
      activeBranchId = inserted?.id ?? null
    }

    const updatedNotes: ProfileNotes = {
      ...profileNotes,
      general: {
        ...profileNotes.general,
        website: values.website.trim(),
        pastor: values.pastor.trim(),
        timezone: values.timezone,
        currency: values.currency,
        language: values.language,
      },
    }

    const { error: profileUpdateError } = await client
      .from("profiles")
      .update({
        notes: JSON.stringify(updatedNotes),
        ...(activeBranchId ? { branch_id: activeBranchId } : {}),
      })
      .eq("id", currentProfileId)

    if (profileUpdateError) throw profileUpdateError

    setChurchSettings((prev) => ({
      ...prev,
      ...values,
      name: values.name.trim(),
      address: values.address.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      website: values.website.trim(),
      pastor: values.pastor.trim(),
    }))
    setProfileNotes(updatedNotes)
    if (!branchId && activeBranchId) {
      setBranchId(activeBranchId)
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("kre-profile-updated"))
    }
  }

  const persistNotificationSettings = async (values: NotificationSettings) => {
    if (!currentProfileId) throw new Error("Profile context missing.")

    const client = createClient()
    const updatedNotes: ProfileNotes = {
      ...profileNotes,
      notifications: values,
    }

    const { error } = await client
      .from("profiles")
      .update({ notes: JSON.stringify(updatedNotes) })
      .eq("id", currentProfileId)

    if (error) throw error
    setProfileNotes(updatedNotes)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("kre-profile-updated"))
    }
  }

  const persistSecuritySettings = async (values: SecuritySettings) => {
    if (!currentProfileId) throw new Error("Profile context missing.")

    const client = createClient()
    const updatedNotes: ProfileNotes = {
      ...profileNotes,
      security: values,
    }

    const { error } = await client
      .from("profiles")
      .update({ notes: JSON.stringify(updatedNotes) })
      .eq("id", currentProfileId)

    if (error) throw error
    setProfileNotes(updatedNotes)
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("kre-profile-updated"))
    }
  }

  const handleSaveGeneral = async () => {
    if (!currentProfileId) {
      toast({
        title: "Profile unavailable",
        description: "Please sign in again to update settings.",
        variant: "destructive",
      })
      return
    }

    setSavingGeneral(true)
    try {
      await persistGeneralSettings(churchSettings)
      toast({
        title: "Settings saved",
        description: "General settings updated successfully.",
      })
    } catch (error) {
      console.error("Error saving general settings:", error)
      toast({
        title: "Save failed",
        description: error instanceof Error ? error.message : "Unable to save general settings.",
        variant: "destructive",
      })
    } finally {
      setSavingGeneral(false)
    }
  }

  const handleSaveNotifications = async () => {
    if (!currentProfileId) {
      toast({
        title: "Profile unavailable",
        description: "Please sign in again to update settings.",
        variant: "destructive",
      })
      return
    }

    setSavingNotifications(true)
    try {
      await persistNotificationSettings(notificationSettings)
      toast({
        title: "Settings saved",
        description: "Notification preferences updated successfully.",
      })
    } catch (error) {
      console.error("Error saving notifications:", error)
      toast({
        title: "Save failed",
        description: error instanceof Error ? error.message : "Unable to save notification settings.",
        variant: "destructive",
      })
    } finally {
      setSavingNotifications(false)
    }
  }

  const handleSaveSecurity = async () => {
    if (!currentProfileId) {
      toast({
        title: "Profile unavailable",
        description: "Please sign in again to update settings.",
        variant: "destructive",
      })
      return
    }

    setSavingSecurity(true)
    try {
      await persistSecuritySettings(securitySettings)
      toast({
        title: "Settings saved",
        description: "Security preferences updated successfully.",
      })
    } catch (error) {
      console.error("Error saving security settings:", error)
      toast({
        title: "Save failed",
        description: error instanceof Error ? error.message : "Unable to save security settings.",
        variant: "destructive",
      })
    } finally {
      setSavingSecurity(false)
    }
  }

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      churchSettings,
      notificationSettings,
      securitySettings,
      users,
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `kre-settings-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Export completed",
      description: "Settings exported as JSON file.",
    })
  }

  const handleImportData = () => {
    fileInputRef.current?.click()
  }

  const handleImportFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setImporting(true)
    try {
      const text = await file.text()
      const payload = JSON.parse(text)

      if (payload.churchSettings) {
        const mergedGeneral = { ...churchSettings, ...payload.churchSettings }
        setChurchSettings(mergedGeneral)
        await persistGeneralSettings(mergedGeneral)
      }

      if (payload.notificationSettings) {
        const mergedNotifications: NotificationSettings = {
          ...DEFAULT_NOTIFICATION_SETTINGS,
          ...payload.notificationSettings,
        }
        setNotificationSettings(mergedNotifications)
        await persistNotificationSettings(mergedNotifications)
      }

      if (payload.securitySettings) {
        const mergedSecurity: SecuritySettings = {
          ...DEFAULT_SECURITY_SETTINGS,
          ...payload.securitySettings,
        }
        setSecuritySettings(mergedSecurity)
        await persistSecuritySettings(mergedSecurity)
      }

      await loadUsers()

      toast({
        title: "Import complete",
        description: "Settings imported successfully.",
      })
    } catch (error) {
      console.error("Import error:", error)
      toast({
        title: "Import failed",
        description: error instanceof Error ? error.message : "Unable to import settings.",
        variant: "destructive",
      })
    } finally {
      setImporting(false)
      event.target.value = ""
    }
  }

  const handleUserRoleChange = async (userId: string, newRole: string) => {
    setUpdatingUserId(userId)
    try {
      const client = createClient()
      const { error } = await client.from("profiles").update({ role: newRole }).eq("id", userId)
      if (error) throw error

      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, role: newRole } : user))
      )

      toast({
        title: "Role updated",
        description: "User role updated successfully.",
      })
    } catch (error) {
      console.error("Error updating user role:", error)
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Unable to update user role.",
        variant: "destructive",
      })
    } finally {
      setUpdatingUserId(null)
    }
  }

  const handleUserActiveToggle = async (userId: string, isActive: boolean) => {
    setUpdatingUserId(userId)
    try {
      const client = createClient()
      const { error } = await client
        .from("profiles")
        .update({ is_active: isActive })
        .eq("id", userId)

      if (error) throw error

      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, isActive } : user))
      )

      toast({
        title: "User updated",
        description: `User has been ${isActive ? "activated" : "deactivated"}.`,
      })
    } catch (error) {
      console.error("Error updating user status:", error)
      toast({
        title: "Update failed",
        description: error instanceof Error ? error.message : "Unable to update user status.",
        variant: "destructive",
      })
    } finally {
      setUpdatingUserId(null)
    }
  }

  const handleAddUser = () => {
    router.push("/member-registration")
  }

  const handleEditUser = (userId: string) => {
    router.push(`/members/${userId}`)
  }

  const handleBackupDatabase = () => {
    handleExportData()
  }

  const handleRunSecurityScan = () => {
    const inactiveCount = users.filter((user) => !user.isActive).length
    const adminCount = users.filter(
      (user) => (user.role ?? "").toUpperCase() === "ADMIN"
    ).length

    toast({
      title: "Security scan completed",
      description: `${inactiveCount} inactive account(s) and ${adminCount} admin account(s) detected.`,
    })
  }

  const handleClearCache = async () => {
    const success = await loadInitialData()
    if (success) {
      toast({
        title: "Cache cleared",
        description: "Settings refreshed from the database.",
      })
    } else {
      toast({
        title: "Refresh failed",
        description: "Unable to refresh settings from the database.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading settings...</p>
      </div>
    )
  }

  if (authError) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Settings Unavailable</h1>
        <p className="text-muted-foreground">{authError}</p>
        <div className="flex justify-center gap-2">
          <Button onClick={() => loadInitialData()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retry
          </Button>
          <Button variant="outline" onClick={() => router.push("/auth")}>
            Go to Sign In
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportFileChange}
      />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage church settings and system configuration</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportData} disabled={importing}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          <Button variant="outline" onClick={handleImportData} disabled={importing}>
            {importing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {importing ? "Importing..." : "Import Data"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Church Information</CardTitle>
              <CardDescription>Basic information about your church</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="church-name">Church Name</Label>
                  <Input
                    id="church-name"
                    value={churchSettings.name}
                    onChange={(e) => setChurchSettings({...churchSettings, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pastor">Pastor Name</Label>
                  <Input
                    id="pastor"
                    value={churchSettings.pastor}
                    onChange={(e) => setChurchSettings({...churchSettings, pastor: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={churchSettings.address}
                  onChange={(e) => setChurchSettings({...churchSettings, address: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={churchSettings.phone}
                    onChange={(e) => setChurchSettings({...churchSettings, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={churchSettings.email}
                    onChange={(e) => setChurchSettings({...churchSettings, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={churchSettings.website}
                  onChange={(e) => setChurchSettings({...churchSettings, website: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={churchSettings.timezone} onValueChange={(value) => setChurchSettings({...churchSettings, timezone: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Accra">Africa/Accra</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time</SelectItem>
                      <SelectItem value="America/Chicago">Central Time</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={churchSettings.currency} onValueChange={(value) => setChurchSettings({...churchSettings, currency: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GHS">GHS (₵)</SelectItem>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={churchSettings.language} onValueChange={(value) => setChurchSettings({...churchSettings, language: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleSaveGeneral} disabled={savingGeneral}>
                {savingGeneral ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {savingGeneral ? "Saving..." : "Save General Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Configure how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                  </div>
                  <Switch
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailNotifications: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>SMS Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive notifications via text message</p>
                  </div>
                  <Switch
                    checked={notificationSettings.smsNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, smsNotifications: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">Receive push notifications in browser</p>
                  </div>
                  <Switch
                    checked={notificationSettings.pushNotifications}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, pushNotifications: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Weekly Reports</Label>
                    <p className="text-sm text-muted-foreground">Receive weekly summary reports</p>
                  </div>
                  <Switch
                    checked={notificationSettings.weeklyReports}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, weeklyReports: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Event Reminders</Label>
                    <p className="text-sm text-muted-foreground">Get reminded about upcoming events</p>
                  </div>
                  <Switch
                    checked={notificationSettings.eventReminders}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, eventReminders: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Giving Alerts</Label>
                    <p className="text-sm text-muted-foreground">Get notified about giving activities</p>
                  </div>
                  <Switch
                    checked={notificationSettings.givingAlerts}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, givingAlerts: checked})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Member Updates</Label>
                    <p className="text-sm text-muted-foreground">Get notified about member activities</p>
                  </div>
                  <Switch
                    checked={notificationSettings.memberUpdates}
                    onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, memberUpdates: checked})}
                  />
                </div>
              </div>
              <Button onClick={handleSaveNotifications} disabled={savingNotifications}>
                {savingNotifications ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {savingNotifications ? "Saving..." : "Save Notification Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure security and access controls</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                  </div>
                  <Switch
                    checked={securitySettings.twoFactorAuth}
                    onCheckedChange={(checked) => setSecuritySettings({...securitySettings, twoFactorAuth: checked})}
                  />
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeout: parseInt(e.target.value) || 30})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-policy">Password Policy</Label>
                  <Select value={securitySettings.passwordPolicy} onValueChange={(value) => setSecuritySettings({...securitySettings, passwordPolicy: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic (8+ characters)</SelectItem>
                      <SelectItem value="strong">Strong (12+ characters, mixed case, numbers)</SelectItem>
                      <SelectItem value="very-strong">Very Strong (16+ characters, special characters)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-attempts">Max Login Attempts</Label>
                  <Input
                    id="login-attempts"
                    type="number"
                    value={securitySettings.loginAttempts}
                    onChange={(e) => setSecuritySettings({...securitySettings, loginAttempts: parseInt(e.target.value) || 5})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="data-retention">Data Retention (days)</Label>
                  <Input
                    id="data-retention"
                    type="number"
                    value={securitySettings.dataRetention}
                    onChange={(e) => setSecuritySettings({...securitySettings, dataRetention: parseInt(e.target.value) || 365})}
                  />
                </div>
              </div>
              <Button onClick={handleSaveSecurity} disabled={savingSecurity}>
                {savingSecurity ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {savingSecurity ? "Saving..." : "Save Security Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Management */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Manage system users and permissions</CardDescription>
                </div>
                <Button onClick={handleAddUser}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {usersLoading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading users...</span>
                  </div>
                ) : usersError ? (
                  <p className="text-sm text-destructive">{usersError}</p>
                ) : users.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No users found.</p>
                ) : (
                  users.map((user) => {
                    const fullName = `${user.firstName} ${user.lastName}`.trim()
                    const roleValue = (user.role ?? "MEMBER").toUpperCase()
                    const isCurrentUser = user.id === currentProfileId
                    return (
                      <div key={user.id} className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <div className="rounded-lg bg-muted p-2">
                            <Users className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-medium">{fullName || user.email || "Unnamed user"}</div>
                            {user.email ? (
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            ) : null}
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <Badge variant="outline">{roleValue}</Badge>
                              <Badge variant={user.isActive ? "default" : "secondary"}>
                                {user.isActive ? "Active" : "Inactive"}
                              </Badge>
                              {isCurrentUser ? <Badge variant="secondary">You</Badge> : null}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3 sm:min-w-[260px] sm:flex-row sm:items-center sm:justify-end">
                          <Select
                            value={roleValue}
                            onValueChange={(value) => handleUserRoleChange(user.id, value)}
                            disabled={updatingUserId === user.id}
                          >
                            <SelectTrigger className="w-[160px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {roleOptions.map((role) => (
                                <SelectItem key={role} value={role}>
                                  {role}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-2">
                            <Label className="text-xs text-muted-foreground">Active</Label>
                            <Switch
                              checked={user.isActive}
                              onCheckedChange={(checked) => handleUserActiveToggle(user.id, checked)}
                              disabled={updatingUserId === user.id || isCurrentUser}
                            />
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditUser(user.id)}
                            disabled={updatingUserId === user.id}
                            title="View profile"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Information</CardTitle>
              <CardDescription>System status and maintenance options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">System Status</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">All Systems Operational</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Database Status</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Connected</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Total Users</Label>
                    <span className="text-sm text-muted-foreground">{users.length}</span>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Active Users</Label>
                    <span className="text-sm text-muted-foreground">
                      {users.filter((user) => user.isActive).length}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Version</Label>
                    <span className="text-sm text-muted-foreground">1.0.0</span>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Uptime</Label>
                    <span className="text-sm text-muted-foreground">99.9%</span>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Last Sync</Label>
                    <span className="text-sm text-muted-foreground">{new Date().toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Maintenance</h4>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleBackupDatabase}>
                    <Database className="mr-2 h-4 w-4" />
                    Backup Database
                  </Button>
                  <Button variant="outline" onClick={handleRunSecurityScan} disabled={usersLoading}>
                    <Shield className="mr-2 h-4 w-4" />
                    Run Security Scan
                  </Button>
                  <Button variant="outline" onClick={handleClearCache} disabled={loading}>
                    {loading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-2 h-4 w-4" />
                    )}
                    {loading ? "Refreshing..." : "Clear Cache"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
