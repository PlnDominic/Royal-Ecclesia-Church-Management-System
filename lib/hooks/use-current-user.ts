"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase"

export interface CurrentUserProfile {
  id: string
  email: string | null
  firstName: string
  lastName: string
  fullName: string
  role?: string | null
  profilePhotoUrl?: string | null
  profilePhotoAlt?: string | null
  branchId?: string | null
  branchName?: string | null
  rawUser?: User
}

interface UseCurrentUserReturn {
  profile: CurrentUserProfile | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

type ProfileRow = {
  id: string
  first_name: string | null
  last_name: string | null
  role?: string | null
  branch_id?: string | null
  profile_photo_url?: string | null
  profile_photo_alt?: string | null
}

const PROFILE_CACHE_TTL = 60_000

let cachedProfile: CurrentUserProfile | null = null
let cachedProfileTimestamp = 0
let cachedProfileError: string | null = null
let cachedProfilePromise: Promise<CurrentUserProfile | null> | null = null

export function useCurrentUser(): UseCurrentUserReturn {
  const supabase = createClient()
  const [profile, setProfile] = useState<CurrentUserProfile | null>(cachedProfile)
  const [loading, setLoading] = useState(!cachedProfile)
  const [error, setError] = useState<string | null>(cachedProfileError)
  const mountedRef = useRef(true)

  const buildProfile = useCallback(async (authUser: User | null) => {
    if (!authUser) {
      return null
    }

    const authDisplayName =
      (authUser.user_metadata?.display_name as string | undefined) ||
      (authUser.user_metadata?.name as string | undefined) ||
      (authUser.user_metadata?.full_name as string | undefined) ||
      [authUser.user_metadata?.first_name, authUser.user_metadata?.last_name]
        .filter(Boolean)
        .join(" ") ||
      authUser.email ||
      "User"

    const authAvatarUrl =
      (authUser.user_metadata?.avatar_url as string | undefined) ||
      (authUser.user_metadata?.picture as string | undefined) ||
      null

    const baseSelect = () =>
      supabase
        .from<ProfileRow>("profiles")
        .select("id, first_name, last_name, role, branch_id, profile_photo_url, profile_photo_alt")
        .limit(1)

    const { data: profileRow, error: profileError } = await baseSelect()
      .eq("id", authUser.id)
      .maybeSingle()

    if (profileError) {
      throw profileError
    }

    if (!profileRow) {
      return {
        id: authUser.id,
        email: authUser.email ?? null,
        firstName: authUser.user_metadata?.first_name ?? "",
        lastName: authUser.user_metadata?.last_name ?? "",
        fullName: authDisplayName,
        role: null,
        branchId: null,
        profilePhotoUrl: authAvatarUrl,
        profilePhotoAlt: authDisplayName,
        rawUser: authUser,
      }
    }

    let branchName: string | null = null
    if (profileRow.branch_id) {
      const { data: branchRow, error: branchError } = await supabase
        .from<{ id: string; name: string | null }>("branches")
        .select("id, name")
        .eq("id", profileRow.branch_id)
        .maybeSingle()
      if (!branchError) {
        branchName = branchRow?.name ?? null
      }
    }

    const firstName = profileRow.first_name ?? ""
    const lastName = profileRow.last_name ?? ""

    return {
      id: profileRow.id,
      email: authUser.email ?? null,
      firstName: firstName || authUser.user_metadata?.first_name || "",
      lastName: lastName || authUser.user_metadata?.last_name || "",
      fullName: authDisplayName,
      role: profileRow.role,
      branchId: profileRow.branch_id ?? null,
      branchName,
      profilePhotoUrl: profileRow.profile_photo_url ?? authAvatarUrl,
      profilePhotoAlt:
        profileRow.profile_photo_alt ??
        (profileRow.first_name || profileRow.last_name
          ? `${profileRow.first_name ?? ""} ${profileRow.last_name ?? ""}`.trim()
          : authDisplayName),
      rawUser: authUser,
    }
  }, [supabase])

  const loadProfile = useCallback(
    async (options: { ignoreCache?: boolean } = {}) => {
      const ignoreCache = options.ignoreCache ?? false
      setLoading(true)
      setError(null)

      const now = Date.now()
      const cacheValid = !ignoreCache && cachedProfile && now - cachedProfileTimestamp < PROFILE_CACHE_TTL

      if (cacheValid) {
        setProfile(cachedProfile)
        setError(cachedProfileError)
        setLoading(false)
        return
      }

      if (!ignoreCache && cachedProfilePromise) {
        try {
          const result = await cachedProfilePromise
          if (mountedRef.current) {
            setProfile(result)
            setError(cachedProfileError)
          }
        } catch (err) {
          if (mountedRef.current) {
            const message = err instanceof Error ? err.message : "Failed to load profile"
            setError(message)
            setProfile(null)
          }
        } finally {
          if (mountedRef.current) {
            setLoading(false)
          }
        }
        return
      }

      const fetchPromise = (async () => {
        const { data, error: authError } = await supabase.auth.getUser()
        if (authError) {
          throw authError
        }

        const resolved = await buildProfile(data.user)
        cachedProfile = resolved
        cachedProfileError = null
        cachedProfileTimestamp = Date.now()
        return resolved
      })()
        .catch((err) => {
          cachedProfile = null
          cachedProfileTimestamp = Date.now()
          cachedProfileError = err instanceof Error ? err.message : "Failed to load profile"
          throw err
        })
        .finally(() => {
          cachedProfilePromise = null
        })

      cachedProfilePromise = fetchPromise

      try {
        const result = await fetchPromise
        if (mountedRef.current) {
          setProfile(result)
          setError(null)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load profile"
        if (mountedRef.current) {
          setProfile(null)
          setError(message)
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false)
        }
      }
    },
    [buildProfile, supabase],
  )

  useEffect(() => {
    mountedRef.current = true
    loadProfile()

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        const result = await buildProfile(session?.user ?? null)
        cachedProfile = result
        cachedProfileError = null
        cachedProfileTimestamp = Date.now()
        if (mountedRef.current) {
          setProfile(result)
          setError(null)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load profile"
        cachedProfile = null
        cachedProfileError = message
        cachedProfileTimestamp = Date.now()
        if (mountedRef.current) {
          setProfile(null)
          setError(message)
        }
      }
    })

    return () => {
      mountedRef.current = false
      listener?.subscription.unsubscribe()
    }
  }, [buildProfile, loadProfile, supabase])

  useEffect(() => {
    if (typeof window === "undefined") return

    const handleProfileUpdated = () => {
      cachedProfileTimestamp = 0
      loadProfile({ ignoreCache: true })
    }

    window.addEventListener("kre-profile-updated", handleProfileUpdated)
    return () => {
      window.removeEventListener("kre-profile-updated", handleProfileUpdated)
    }
  }, [loadProfile])

  const refresh = useCallback(() => loadProfile({ ignoreCache: true }), [loadProfile])

  return { profile, loading, error, refresh }
}
