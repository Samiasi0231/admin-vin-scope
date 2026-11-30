import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppLayout } from '@/components/layout/index'
import AuthLayout from '@/components/layout/auth'
import { ProtectedRoute, RootRoute } from '@/components/layout/protected-route'
import Login from '@/pages/auth/login'
import Dashboard from '@/pages/dashboard'
import Users from '@/pages/users/index'
import UserDetailPage from '@/pages/users/detail'
import Transactions from '@/pages/transactions'
import Logs from '@/pages/logs'
import VinCache from '@/pages/vin-cache/'
import Fees from '@/pages/fees'
import AuditLogs from '@/pages/audit-logs'
import Admins from '@/pages/admins/'
import Settings from '@/pages/settings'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/users/:id" element={<UserDetailPage />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/logs" element={<Logs />} />
            <Route path="/vin-cache" element={<VinCache />} />
            <Route path="/fees" element={<Fees />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="/settings" element={<Settings />} /> 
            <Route element={<RootRoute />}>
           <Route path="/admins" element={<Admins />} /> 
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-right" richColors closeButton />
    </>
  )
}
