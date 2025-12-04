"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Lock, UserPlus } from "lucide-react"

import { auth } from "@/lib/supabase"
import { toast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

const signInSchema = z.object({
  email: z.string().min(1, { message: "Email is required" }).email({ message: "Enter a valid email" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
})

const signUpSchema = signInSchema
  .extend({
    firstName: z.string().min(1, { message: "First name is required" }),
    lastName: z.string().min(1, { message: "Last name is required" }),
    confirmPassword: z.string().min(6, { message: "Confirm your password" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

type SignInValues = z.infer<typeof signInSchema>
type SignUpValues = z.infer<typeof signUpSchema>

const AUTH_VIEW_PARAM = "view"

export default function AuthPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin")
  const [isSignInLoading, setIsSignInLoading] = useState(false)
  const [isSignUpLoading, setIsSignUpLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
    },
  })

  useEffect(() => {
    const nextView = searchParams.get(AUTH_VIEW_PARAM)
    if (nextView === "signup") {
      setActiveTab("signup")
    } else {
      setActiveTab("signin")
    }
  }, [searchParams])

  useEffect(() => {
    let isMounted = true

    const handleOAuthCallback = async () => {
      if (!isMounted || typeof window === "undefined") return

      const hash = window.location.hash
      const search = window.location.search
      const hasOAuthParams =
        hash.includes("access_token") ||
        hash.includes("refresh_token") ||
        hash.includes("provider_token") ||
        search.includes("code")

      console.log("[auth-page] checking OAuth callback", {
        hasOAuthParams,
        hashPresent: hash.length > 0,
        searchPresent: search.length > 0,
      })

      if (!hasOAuthParams) return

      const sanitizedLocation = `${window.location.origin}${window.location.pathname}`
      const clientEpochSeconds = Math.floor(Date.now() / 1000)
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
      const hashParams = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash)
      const searchParamsFromUrl = new URLSearchParams(search)

      console.log("[auth-page] oauth callback context", {
        sanitizedLocation,
        clientEpochSeconds,
        timezone,
        hashParamKeys: Array.from(hashParams.keys()),
        searchHasCode: searchParamsFromUrl.has("code"),
      })

      setIsGoogleLoading(true)
      const { error } = await auth.handleAuthCallback()

      if (error) {
        console.error("[auth-page] handleAuthCallback returned error", error)
      } else {
        console.log("[auth-page] handleAuthCallback completed, redirecting to dashboard")
      }

      if (error) {
        toast({
          title: "Google sign-in failed",
          description: error.message,
          variant: "destructive",
        })
        setIsGoogleLoading(false)
        return
      }

      router.replace("/dashboard")
      router.refresh()
      setIsGoogleLoading(false)
    }

    handleOAuthCallback()

    return () => {
      isMounted = false
    }
  }, [router])

  useEffect(() => {
    let isMounted = true

    const checkSession = async () => {
      const { session } = await auth.getCurrentSession()
      if (session && isMounted) {
        router.replace("/dashboard")
      }
    }

    checkSession()

    return () => {
      isMounted = false
    }
  }, [router])

  const handleSignIn = async (values: SignInValues) => {
    setIsSignInLoading(true)
    const { error } = await auth.signIn(values.email, values.password)

    if (error) {
      toast({
        title: "Sign in failed",
        description: error.message,
        variant: "destructive",
      })
      setIsSignInLoading(false)
      return
    }

    toast({
      title: "Welcome back",
      description: "Redirecting to your dashboard...",
    })

    router.push("/dashboard")
    router.refresh()
  }

  const handleSignUp = async (values: SignUpValues) => {
    setIsSignUpLoading(true)
    const { data, error } = await auth.signUp(values.email, values.password, {
      firstName: values.firstName,
      lastName: values.lastName,
    })

    if (error) {
      toast({
        title: "Sign up failed",
        description: error.message,
        variant: "destructive",
      })
      setIsSignUpLoading(false)
      return
    }

    if (data.session) {
      toast({
        title: "Account created",
        description: "Welcome! Redirecting to your dashboard...",
      })
      router.push("/dashboard")
      router.refresh()
      return
    }

    toast({
      title: "Check your email",
      description: "Please confirm your email address to activate your account.",
    })

    setIsSignUpLoading(false)
    setActiveTab("signin")
  }

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true)
    const { error } = await auth.signInWithGoogle()
    if (error) {
      toast({
        title: "Google sign-in failed",
        description: error.message,
        variant: "destructive",
      })
      setIsGoogleLoading(false)
    }
  }

  const renderSignInForm = () => (
    <Form {...signInForm}>
      <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-6">
        <FormField
          control={signInForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input placeholder="you@example.com" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={signInForm.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-between text-sm">
          <div />
          <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground">
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full rounded-full bg-slate-900 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          disabled={isSignInLoading}
        >
          {isSignInLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4" />}
          Sign in
        </Button>
      </form>
    </Form>
  )

  const renderSignUpForm = () => (
    <Form {...signUpForm}>
      <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={signUpForm.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First name</FormLabel>
                <FormControl>
                  <Input placeholder="Kadosh" autoComplete="given-name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={signUpForm.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last name</FormLabel>
                <FormControl>
                  <Input placeholder="Member" autoComplete="family-name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={signUpForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input placeholder="you@example.com" autoComplete="email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={signUpForm.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={signUpForm.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm password</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full rounded-full bg-slate-900 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          disabled={isSignUpLoading}
        >
          {isSignUpLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
          Create account
        </Button>
      </form>
    </Form>
  )

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-200/40 via-white to-slate-200 dark:from-amber-500/10 dark:via-slate-950 dark:to-slate-900" aria-hidden />
      <div className="absolute left-1/2 top-[-15%] h-96 w-96 -translate-x-1/2 rounded-full bg-amber-400/30 blur-3xl dark:bg-amber-500/10" aria-hidden />
      <div className="absolute bottom-[-20%] left-[10%] h-80 w-80 rounded-full bg-slate-500/10 blur-3xl dark:bg-slate-700/20" aria-hidden />

      <div className="relative z-10 flex min-h-screen items-center px-4 py-16 sm:px-6 lg:px-8">
        <Card className="mx-auto w-full max-w-md overflow-hidden border border-white/50 bg-white/95 p-8 shadow-[0_50px_120px_-28px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-10 dark:border-slate-800/70 dark:bg-slate-950/80">
          <CardHeader className="mx-auto w-full max-w-md px-0 pb-6 text-center">
            <div className="mb-6 flex justify-center">
              <Image src="/logo.png" alt="Kadosh Royal Ecclesia logo" width={240} height={72} className="h-20 w-auto" priority />
            </div>
            <CardTitle className="text-3xl font-semibold tracking-tight">Access your account</CardTitle>
            <CardDescription className="text-base text-muted-foreground">
              Sign in to continue or create an account to get started with the platform.
            </CardDescription>
          </CardHeader>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "signin" | "signup")} className="mx-auto w-full max-w-md space-y-6">
            <TabsList className="grid grid-cols-2 gap-2 rounded-full border border-slate-200/70 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/60">
              <TabsTrigger
                value="signin"
                className="rounded-full text-sm font-semibold tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Sign in
              </TabsTrigger>
              <TabsTrigger
                value="signup"
                className="rounded-full text-sm font-semibold tracking-wide transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Sign up
              </TabsTrigger>
            </TabsList>

            <CardContent className="space-y-6 px-0">
              <Button
                type="button"
                variant="outline"
                className="w-full justify-center rounded-full border-slate-200/70 bg-white/90 text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-100"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading || isSignInLoading || isSignUpLoading}
              >
                {isGoogleLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden>
                    <path
                      d="M23.49 12.27c0-.78-.07-1.53-.2-2.27H12v4.3h6.46c-.28 1.43-1.12 2.64-2.39 3.45v2.86h3.86c2.26-2.08 3.56-5.15 3.56-8.34Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 24c3.24 0 5.95-1.06 7.94-2.89l-3.86-2.86c-1.08.72-2.47 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.95H1.28v3.07C3.26 21.44 7.3 24 12 24Z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.27 14.45c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.84H1.28A11.99 11.99 0 0 0 0 12.18c0 1.93.46 3.76 1.28 5.34l3.99-3.07Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 4.74c1.76 0 3.33.6 4.57 1.78l3.42-3.42C17.95 1.19 15.24 0 12 0 7.3 0 3.26 2.56 1.28 6.84l3.99 3.07C6.22 6.85 8.87 4.74 12 4.74Z"
                      fill="#EA4335"
                    />
                  </svg>
                )}
                Continue with Google
              </Button>

              <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-muted-foreground">
                <Separator className="flex-1" />
                Use your email
                <Separator className="flex-1" />
              </div>

              <TabsContent value="signin" className="m-0">
                {renderSignInForm()}
              </TabsContent>

              <TabsContent value="signup" className="m-0">
                {renderSignUpForm()}
              </TabsContent>
            </CardContent>

            <CardFooter className="px-0 pt-6">
              {activeTab === "signin" ? (
                <p className="text-sm text-muted-foreground">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("signup")}
                    className="font-semibold text-primary hover:underline"
                  >
                    Create one
                  </button>
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("signin")}
                    className="font-semibold text-primary hover:underline"
                  >
                    Sign in instead
                  </button>
                </p>
              )}
            </CardFooter>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}
