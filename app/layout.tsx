import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { ConditionalLayout } from "@/components/layout/conditional-layout"
import "./globals.css"

export const metadata: Metadata = {
  title: "Kadosh Royal Ecclesia - Church Management Platform",
  description:
    "Comprehensive church management platform for modern ministry. Manage members, track attendance, handle giving, and engage your congregation.",
  keywords: ["church management", "member management", "attendance tracking", "church software", "ministry platform"],
  authors: [{ name: "KRE Development Team" }],
  creator: "Kadosh Royal Ecclesia",
  publisher: "KRE Platform",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ThemeProvider>
          <ConditionalLayout>
            <Suspense fallback={null}>{children}</Suspense>
          </ConditionalLayout>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
