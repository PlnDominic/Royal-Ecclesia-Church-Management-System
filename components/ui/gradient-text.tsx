"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface GradientTextProps extends React.HTMLAttributes<HTMLElement> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span"
  gradient?: "primary" | "secondary" | "rainbow" | "sunset" | "ocean"
}

const gradients = {
  primary: "from-blue-600 via-purple-600 to-indigo-600",
  secondary: "from-green-400 to-blue-500",
  rainbow: "from-pink-500 via-red-500 to-yellow-500",
  sunset: "from-orange-400 via-red-500 to-pink-600",
  ocean: "from-blue-400 via-cyan-500 to-teal-600"
}

const GradientText = React.forwardRef<HTMLElement, GradientTextProps>(
  ({ className, as: Component = "span", gradient = "primary", children, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(
          "bg-gradient-to-r bg-clip-text text-transparent animate-gradient-x",
          gradients[gradient],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    )
  }
)
GradientText.displayName = "GradientText"

export { GradientText }

