
import { AlertCircle, Loader } from 'lucide-react'
import type { ReactNode } from 'react'

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <Loader
      size={size}
      className="animate-spin text-primary"
      aria-label="Loading"
    />
  )
}

export function PageLoader() {
  return (
    <div className="flex justify-center py-24">
      <Spinner size={26} />
    </div>
  )
}

export function ErrorNotice({
  message,
  action,
}: {
  message: string
  action?: ReactNode
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      <AlertCircle
        size={16}
        className="mt-0.5 shrink-0"
        aria-hidden
      />

      <div className="flex-1">{message}</div>
      {action}
    </div>
  )
}
