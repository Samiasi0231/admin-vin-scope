
import * as React from 'react'
import { cn } from '@/utils'
import { controlClass } from './input'

export function Select({
  className,
  children,
  ...props
}: React.ComponentProps<'select'>) {
  return (
    <select
      className={cn(controlClass, 'pr-8', className)}
      {...props}
    >
      {children}
    </select>
  )
}
