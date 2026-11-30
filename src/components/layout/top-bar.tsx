
import { Menu } from 'lucide-react'
import { useStore } from '@/store'
import { fullName, initials } from '@/utils'
import { StatusBadge } from '@/components/material/status-badge'
export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { admin } = useStore()
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 lg:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-3">
        {admin?.is_root && (
          <StatusBadge variant="blue">Root admin</StatusBadge>
        )}

        <div className="hidden text-right sm:block">
          <p className="text-sm leading-tight font-semibold text-gray-800">
            {admin ? fullName(admin) : ''}
          </p>
          <p className="text-xs leading-tight text-gray-500">
            {admin?.email}
          </p>
        </div>

        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {initials(admin) || '?'}
        </div>
      </div>
    </header>
  )
}
