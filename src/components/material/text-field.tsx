
import { useId, type ComponentProps, type ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/testarea'
import { cn } from '@/utils'

interface FieldShellProps {
  id: string
  label?: string
  labelEnd?: ReactNode
  error?: string
  hint?: string
  children: ReactNode
}

function FieldShell({
  id,
  label,
  labelEnd,
  error,
  hint,
  children,
}: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
          {labelEnd}
        </div>
      )}

      {children}

      {error && <p className="text-xs text-destructive">{error}</p>}
      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

type Shared = {
  label?: string
  labelEnd?: ReactNode
  error?: string
  hint?: string
}

export function TextField({
  label,
  labelEnd,
  error,
  hint,
  id,
  className,
  ...props
}: Shared & ComponentProps<typeof Input>) {
  const autoId = useId()
  const inputId = id ?? autoId

  return (
    <FieldShell
      id={inputId}
      label={label}
      labelEnd={labelEnd}
      error={error}
      hint={hint}
    >
      <Input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn('bg-background', className)}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectField({
  label,
  labelEnd,
  error,
  hint,
  id,
  className,
  children,
  ...props
}: Shared & ComponentProps<typeof Select>) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <FieldShell
      id={selectId}
      label={label}
      labelEnd={labelEnd}
      error={error}
      hint={hint}
    >
      <Select
        id={selectId}
        aria-invalid={error ? true : undefined}
        className={className}
        {...props}
      >
        {children}
      </Select>
    </FieldShell>
  )
}

export function TextAreaField({
  label,
  labelEnd,
  error,
  hint,
  id,
  className,
  ...props
}: Shared & ComponentProps<typeof Textarea>) {
  const autoId = useId()
  const areaId = id ?? autoId

  return (
    <FieldShell
      id={areaId}
      label={label}
      labelEnd={labelEnd}
      error={error}
      hint={hint}
    >
      <Textarea
        id={areaId}
        aria-invalid={error ? true : undefined}
        className={className}
        {...props}
      />
    </FieldShell>
  )
}

/** Unlabeled input for filter bars. */
export function FormInput({
  className,
  ...props
}: ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn('bg-background', className)}
      {...props}
    />
  )
}
