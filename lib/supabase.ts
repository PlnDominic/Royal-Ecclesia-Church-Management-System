import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const resolveAppUrl = () => {
  const envUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== 'undefined' ? window.location.origin : undefined)

  const resolved = envUrl ?? 'http://localhost:3000'

  const payload = {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    appUrl: process.env.NEXT_PUBLIC_APP_URL,
    hasWindowOrigin: typeof window !== 'undefined',
    resolved,
    usedFallback: !envUrl,
  }

  if (typeof window !== 'undefined') {
    console.log('[auth] resolveAppUrl (client)', payload)
  } else {
    console.log('[auth] resolveAppUrl (server)', payload)
  }

  return resolved
}

// Singleton instance for client-side usage
let clientInstance: ReturnType<typeof createSupabaseClient> | null = null

// Client-side createClient function for components
export const createClient = () => {
  if (typeof window !== 'undefined') {
    // On client-side, reuse the same instance to avoid multiple GoTrueClient warnings
    if (!clientInstance) {
      clientInstance = createSupabaseClient(supabaseUrl, supabaseAnonKey)
    }
    return clientInstance
  }
  // On server-side, create a new instance each time for per-request isolation
  return createSupabaseClient(supabaseUrl, supabaseAnonKey)
}

// Legacy singleton export - now points to the same client instance
export const supabase = createClient()

// Auth helper functions
export const auth = {
  // Sign up with email and password
  signUp: async (email: string, password: string, userData: { firstName: string; lastName: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: userData.firstName,
          last_name: userData.lastName,
        }
      }
    })
    return { data, error }
  },

  // Sign in with email and password
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },

  // Sign in with Google
  signInWithGoogle: async () => {
    const resolvedAppUrl = resolveAppUrl()
    const redirectTo = `${resolvedAppUrl}/auth`

    console.log('[auth] signInWithGoogle initiating', {
      redirectTo,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
      appUrl: process.env.NEXT_PUBLIC_APP_URL,
    })

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
      }
    })

    console.log('[auth] signInWithOAuth response', {
      sanitizedUrl: data?.url ? data.url.split('?')[0] : null,
      error: error?.message,
    })
    return { data, error }
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  },

  // Handle auth session from URL (for OAuth callbacks)
  handleAuthCallback: async () => {
    const hasWindow = typeof window !== 'undefined'
    const hash = hasWindow ? window.location.hash : ''
    const search = hasWindow ? window.location.search : ''
    const hasOAuthParams = hash.includes('access_token') || hash.includes('refresh_token') || hash.includes('provider_token') || search.includes('code')

    const logSessionTiming = (session: Session | null, contextLabel: string, errorMessage?: string | null) => {
      const clientEpochSeconds = Math.floor(Date.now() / 1000)
      const expiresAt = session?.expires_at ?? null
      const expiresIn = session?.expires_in ?? null
      const issuedAtEstimate = typeof expiresAt === 'number' && typeof expiresIn === 'number'
        ? expiresAt - expiresIn
        : null
      const skewSeconds = typeof issuedAtEstimate === 'number'
        ? issuedAtEstimate - clientEpochSeconds
        : null

      console.log('[auth] handleAuthCallback timing', {
        context: contextLabel,
        clientEpochSeconds,
        sessionExpiresAt: expiresAt,
        sessionExpiresIn: expiresIn,
        issuedAtEstimate,
        skewSeconds,
        errorMessage: errorMessage ?? null,
      })
    }

    const ensureSession = <T extends { data: any; error: any }>(result: T, context: string): T => {
      if (!result.error) {
        const session = result.data?.session
        if (!session) {
          const missingSessionError = new Error(`No session returned during ${context}`)
          console.error('[auth] handleAuthCallback missing session', { context })
          return { ...result, error: missingSessionError }
        }
      }
      return result
    }

    if (hasWindow && hasOAuthParams) {
      console.log('[auth] handleAuthCallback detected OAuth params', {
        hashPresent: hash.length > 0,
        searchPresent: search.length > 0,
      })

      const currentUrl = new URL(window.location.href)
      const searchParams = currentUrl.searchParams
      const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)
      const hasPkceCode = searchParams.has('code')

      if (hasPkceCode) {
        const code = searchParams.get('code')

        if (!code) {
          console.warn('[auth] handleAuthCallback detected PKCE params without code, falling back to getSession')
          const fallbackResult = await supabase.auth.getSession()
          logSessionTiming(fallbackResult.data?.session ?? null, 'pkce fallback getSession', fallbackResult.error?.message ?? null)
          return fallbackResult
        }

        const exchangeResult = await supabase.auth.exchangeCodeForSession(code)
        const { data, error } = exchangeResult

        if (!error) {
          searchParams.delete('code')
          searchParams.delete('state')
          const cleanedSearch = searchParams.toString()
          const url = `${currentUrl.origin}${currentUrl.pathname}${cleanedSearch ? `?${cleanedSearch}` : ''}`
          window.history.replaceState({}, document.title, url)
          console.log('[auth] handleAuthCallback cleaned URL', { url })
        }

        console.log('[auth] handleAuthCallback session result', {
          hasSession: Boolean(data?.session),
          error: error?.message,
        })

        logSessionTiming(data?.session ?? null, 'pkce exchange', error?.message ?? null)

        return ensureSession(exchangeResult, 'PKCE exchange')
      }

      const accessToken = hashParams.get('access_token')
      const refreshToken = hashParams.get('refresh_token')
      const providerToken = hashParams.get('provider_token')
      const providerRefreshToken = hashParams.get('provider_refresh_token')

      if (accessToken && refreshToken) {
        const setSessionResult = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
        const { data, error } = setSessionResult

        if (!error && data.session) {
          if (providerToken) {
            data.session.provider_token = providerToken
          }
          if (providerRefreshToken) {
            data.session.provider_refresh_token = providerRefreshToken
          }
        }

        if (!error) {
          const cleanedSearch = searchParams.toString()
          const url = `${currentUrl.origin}${currentUrl.pathname}${cleanedSearch ? `?${cleanedSearch}` : ''}`
          window.history.replaceState({}, document.title, url)
          console.log('[auth] handleAuthCallback cleaned URL', { url })
        }

        console.log('[auth] handleAuthCallback session result', {
          hasSession: Boolean(data?.session),
          error: error?.message,
        })

        logSessionTiming(data?.session ?? null, 'implicit token handling', error?.message ?? null)

        return ensureSession(setSessionResult, 'implicit token handling')
      }

      console.warn('[auth] handleAuthCallback missing expected tokens in hash, falling back to getSession')
      const fallbackResult = await supabase.auth.getSession()
      logSessionTiming(fallbackResult.data?.session ?? null, 'missing tokens fallback', fallbackResult.error?.message ?? null)
      return ensureSession(fallbackResult, 'fallback after missing tokens')
    }

    console.log('[auth] handleAuthCallback no OAuth params, fetching existing session')

    const sessionResult = await supabase.auth.getSession()
    logSessionTiming(sessionResult.data?.session ?? null, 'no oauth params', sessionResult.error?.message ?? null)
    return sessionResult
  },

  // Get current session
  getCurrentSession: async () => {
    const { data: { session }, error } = await supabase.auth.getSession()
    return { session, error }
  },

  // Reset password (Supabase handles this automatically)
  resetPassword: async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${resolveAppUrl()}/reset-password`,
    })
    return { data, error }
  },

  // Update password
  updatePassword: async (password: string) => {
    const { data, error } = await supabase.auth.updateUser({
      password: password
    })
    return { data, error }
  }
}
