
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
        <Icon
          className="text-gray-400"
          size={18}
          strokeWidth={1.5}
        />
      </div>

      <h3 className="mb-1 text-sm font-semibold text-gray-700">
        {title}
      </h3>

      {description && (
        <p className="max-w-xs text-sm leading-relaxed text-gray-500">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
