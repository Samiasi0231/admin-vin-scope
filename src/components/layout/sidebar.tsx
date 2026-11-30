
import {
  ArrowLeftRight,
  Database,
  LayoutDashboard,
  LogOut,
  Percent,
  ScanSearch,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSWRConfig } from 'swr'
import { useStore } from '@/store'
import { cn } from '@/utils'
import { Logo } from './logo'

interface NavItem {
  to: string
  icon: LucideIcon
  label: string
  rootOnly?: boolean
  end?: boolean
}

const navItems: NavItem[] = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/users', icon: Users, label: 'Users' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/logs', icon: ScanSearch, label: 'VIN lookups' },
  { to: '/vin-cache', icon: Database, label: 'VIN cache' },
  { to: '/fees', icon: Percent, label: 'Fees' },
  { to: '/audit-logs', icon: ScrollText, label: 'Audit log' },
  { to: '/admins', icon: ShieldCheck, label: 'Admins', rootOnly: true },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { admin, unsetAuth } = useStore()
  const { mutate } = useSWRConfig()
  const navigate = useNavigate()

  async function handleLogout() {
    unsetAuth()

    // Clear cached data after logout.
    await mutate(() => true, undefined, { revalidate: false })

    navigate('/login')
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/25 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-30 flex h-full w-60 flex-col border-r border-gray-200 bg-white transition-transform duration-200',
          'lg:static lg:z-auto lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-gray-100 px-5">
          <Logo />

          <button
            onClick={onClose}
            className="p-1 text-gray-400 transition-colors hover:text-gray-600 lg:hidden"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav
          className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-3"
          aria-label="Main"
        >
          {navItems
            .filter(item => !item.rootOnly || admin?.is_root)
            .map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-100',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={16} strokeWidth={isActive ? 2 : 1.75} />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
        </nav>

        <div className="border-t border-gray-100 px-3 py-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <LogOut size={16} strokeWidth={1.75} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}
