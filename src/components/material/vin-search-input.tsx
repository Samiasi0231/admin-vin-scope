import * as React from 'react'
import type { LucideIcon } from 'lucide-react'
import { FormInput } from '@/components/material/text-field'
import { cn } from '@/utils'

export interface VinSearchInputProps extends React.ComponentProps<typeof FormInput> {
  icon: LucideIcon
}

export function VinSearchInput({ icon: Icon, className, ...props }: VinSearchInputProps) {
  return (
    <div className="relative flex-1 min-w-0">
      <Icon
        className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
        strokeWidth={2}
        aria-hidden
      />
      <FormInput className={cn('pl-8 font-mono uppercase tracking-wider', className)} {...props} />
    </div>
  )
}
