
import { Navigate, Outlet } from 'react-router-dom'
import { useStore } from '@/store'
import { Logo } from './logo'

export default function AuthLayout() {
  const { auth } = useStore()

  if (auth) return <Navigate to="/" replace />

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F8FA] p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <Outlet />
      </div>
    </div>
  )
}
