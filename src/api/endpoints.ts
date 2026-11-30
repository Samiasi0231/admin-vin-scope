export const endpoints = {
  // auth
  login: '/auth/login',
  me: '/auth/me',
  changePassword: '/auth/change-password',
  // dashboard
  dashboard: '/dashboard',
  auditLogs: '/dashboard/audit-logs',
  // users
  users: '/users',
  user: '/users/:id',
  userStatus: '/users/:id/status',
  userUnlock: '/users/:id/unlock',
  userApiKey: '/users/:id/api-key',
  // transactions + wallet
  transactions: '/transactions',
  walletAdjust: '/transactions/:id/wallet/adjust',
  // VIN lookup logs
  logs: '/logs',
  // VIN cache
  vinCache: '/vin-cache',
  vinCacheItem: '/vin-cache/:vin',
  // fees
  fees: '/fees',
  fee: '/fees/:id',
  // admins (root only)
  admins: '/admins',
  admin: '/admins/:id',
  adminStatus: '/admins/:id/status',
} as const