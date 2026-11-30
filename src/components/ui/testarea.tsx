
import * as React from 'react'
import { cn } from '@/utils'
import { controlClass } from './input'

export function Textarea({
  className,
  ...props
}: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(controlClass, 'h-auto min-h-20 py-2', className)}
      {...props}
    />
  )
}
