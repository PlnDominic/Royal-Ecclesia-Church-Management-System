"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface AnimatedCounterProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number
  duration?: number
  suffix?: string
  prefix?: string
}

const AnimatedCounter = React.forwardRef<HTMLSpanElement, AnimatedCounterProps>(
  ({ className, value, duration = 2000, suffix = "", prefix = "", ...props }, ref) => {
    const [count, setCount] = React.useState(0)
    const [isVisible, setIsVisible] = React.useState(false)

    React.useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true)
          }
        },
        { threshold: 0.1 }
      )

      if (ref && 'current' in ref && ref.current) {
        observer.observe(ref.current)
      }

      return () => observer.disconnect()
    }, [ref])

    React.useEffect(() => {
      if (!isVisible) return

      let start = 0
      const startTimestamp = Date.now()
      let animationId: number | null = null
      
      const updateCounter = () => {
        const now = Date.now()
        const progress = Math.min((now - startTimestamp) / duration, 1)
        
        const currentCount = Math.floor(progress * value)
        setCount(currentCount)
        
        if (progress < 1) {
          animationId = requestAnimationFrame(updateCounter)
        }
      }
      
      animationId = requestAnimationFrame(updateCounter)

      return () => {
        if (animationId !== null) {
          cancelAnimationFrame(animationId)
        }
      }
    }, [isVisible, value, duration])

    return (
      <span
        ref={ref}
        className={cn("font-bold tabular-nums", className)}
        {...props}
      >
        {prefix}{count.toLocaleString()}{suffix}
      </span>
    )
  }
)
AnimatedCounter.displayName = "AnimatedCounter"

export { AnimatedCounter }

