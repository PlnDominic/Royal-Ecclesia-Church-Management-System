"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface FloatingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number
  direction?: "up" | "down" | "left" | "right"
}

const FloatingCard = React.forwardRef<HTMLDivElement, FloatingCardProps>(
  ({ className, delay = 0, direction = "up", children, ...props }, ref) => {
    const [isVisible, setIsVisible] = React.useState(false)

    React.useEffect(() => {
      const timer = setTimeout(() => setIsVisible(true), delay)
      return () => clearTimeout(timer)
    }, [delay])

    const directionClasses = {
      up: "translate-y-8",
      down: "-translate-y-8", 
      left: "translate-x-8",
      right: "-translate-x-8"
    }

    return (
      <div
        ref={ref}
        className={cn(
          "transition-all duration-1000 ease-out",
          isVisible 
            ? "opacity-100 translate-x-0 translate-y-0" 
            : `opacity-0 ${directionClasses[direction]}`,
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
FloatingCard.displayName = "FloatingCard"

export { FloatingCard }

