
import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/utils'

export type StatusBadgeTone =
  | 'green'
  | 'red'
  | 'blue'
  | 'amber'
  | 'gray'

const toneClass: Record<StatusBadgeTone, string> = {
  green: 'border-emerald-600/15 bg-emerald-50 text-emerald-800',
  red: 'border-red-600/15 bg-red-50 text-red-800',
  blue: 'border-primary/20 bg-primary/10 text-primary',
  amber: 'border-amber-600/20 bg-amber-50 text-amber-800',
  gray: 'border-border bg-muted text-muted-foreground',
}

export interface StatusBadgeProps {
  variant?: StatusBadgeTone
  children: ReactNode
  className?: string
}

export function StatusBadge({
  variant = 'gray',
  children,
  className,
}: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-full font-medium',
        toneClass[variant],
        className,
      )}
    >
      {children}
    </Badge>
  )
}
