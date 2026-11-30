
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { endpoints } from '@/api/endpoints'
import type { Admin } from '@/api/types'
import { useApi } from '@/api/hooks/use-api'
import { useStore } from '@/store'
import { Sidebar } from './sidebar'
import { TopBar } from './top-bar'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { setAdmin } = useStore()

  useApi<Admin>(endpoints.me, {
    skipErrorHandling: true,
    onSuccess: res => {
      if (res.data) setAdmin(res.data as Admin)
    },
  })

  return (
    <div className="flex h-screen overflow-hidden bg-[#F6F8FA]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto p-5 lg:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
