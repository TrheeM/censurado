import type React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface MobileOptimizedCardProps {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
  compact?: boolean
}

export function MobileOptimizedCard({
  title,
  description,
  children,
  className,
  compact = false,
}: MobileOptimizedCardProps) {
  return (
    <Card
      className={cn(
        "w-full transition-all duration-200",
        "hover:shadow-md active:scale-[0.98]",
        "touch-manipulation",
        className,
      )}
    >
      {(title || description) && (
        <CardHeader className={cn(compact ? "pb-3" : "pb-4", "px-4 pt-4 sm:px-6 sm:pt-6")}>
          {title && (
            <CardTitle className={cn("text-base sm:text-lg", compact && "text-sm sm:text-base")}>{title}</CardTitle>
          )}
          {description && (
            <CardDescription className={cn("text-sm", compact && "text-xs")}>{description}</CardDescription>
          )}
        </CardHeader>
      )}
      <CardContent className={cn("px-4 pb-4 sm:px-6 sm:pb-6", !title && !description && "pt-4 sm:pt-6")}>
        {children}
      </CardContent>
    </Card>
  )
}
