import type { AxiosRequestConfig } from 'axios'

export interface ValidationError {
  path?: string
  param?: string
  message?: string
  msg?: string
  location?: string
}

export interface ApiResponse<T> {
  message: string
  data: T | null
  errors?: ValidationError[]
}

export interface ApiError {
  message: string
  status?: number
  errors?: ValidationError[]
  data?: unknown
}

export interface RequestOptions extends AxiosRequestConfig {
  skipErrorHandling?: boolean
}

/** Persisted session: JWT and server expiry (no refresh endpoint in this API). */
export interface IAuth {
  access_token: string
  expires_at: string
}

export interface Paginated {
  total: number
  page: number
  limit: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface UserSummary {
  id: string
  first_name: string
  last_name: string
  email: string
}

export interface AdminSummary extends UserSummary {
  is_root: boolean
}

/** Basic person info, or just the id when the record no longer exists. */
export type Ref<T> = T | { id: string }

export type Outcome = 'success' | 'failed'
export type TxType = 'credit' | 'debit'

// ----- auth -----
export interface Admin {
  id: string
  first_name: string
  last_name: string
  email: string
  is_root: boolean
}

export interface LoginPayload {
  email: string
  password: string
}

export interface LoginResponse extends IAuth {
  admin: Admin
}

export interface ChangePasswordPayload {
  current_password: string
  new_password: string
}

// ----- dashboard -----
export interface DashboardData {
  range: { days: number; from: string; to: string; timezone: string }
  metrics: {
    users_total: number
    users_active: number
    users_new_in_range: number
    active_api_keys: number
    vin_lookups_success: number
    vin_lookups_failed: number
    vin_lookups_total: number
    vin_lookups_today: number
    lookup_success_rate_percent: number | null
    credits_issued: number
    credits_spent_on_vin_lookups: number
    credits_manually_debited: number
    wallet_balance_outstanding: number
    vin_cache_entries: number
  }
  series: {
    lookups: Array<{ date: string; success: number; failed: number }>
    signups: Array<{ date: string; count: number }>
    credits_spent: Array<{ date: string; amount: number }>
  }
  top_users: Array<{ user: UserSummary | null; lookups: number; failed: number }>
  recent_failures: Array<{
    id: string
    user: UserSummary | null
    vin: string
    ip?: string
    error?: { message?: string; status_code?: number }
    at: string
  }>
}

// ----- audit log -----
export const AUDIT_ACTIONS = [
  'admin.login',
  'admin.login_failed',
  'admin.password_change',
  'admin.create',
  'admin.update',
  'admin.activate',
  'admin.deactivate',
  'user.activate',
  'user.deactivate',
  'user.unlock',
  'user.api_key_revoke',
  'wallet.credit',
  'wallet.debit',
  'vin_cache.delete',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export interface AuditEntry {
  id: string
  action: AuditAction
  admin: Ref<AdminSummary>
  target_admin: Ref<AdminSummary> | null
  target_user: Ref<UserSummary> | null
  ip: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export interface AuditPage extends Paginated {
  audit_logs: AuditEntry[]
}

// ----- users -----
export interface UserRow extends UserSummary {
  is_active: boolean
  email_verified: boolean
  is_locked: boolean
  wallet_balance: number
  created_at: string
}

export interface UsersPage extends Paginated {
  users: UserRow[]
}

export interface UserDetail extends UserSummary {
  is_active: boolean
  email_verified: boolean
  locked_until: string | null
  attempts: { login: number; otp_verification: number }
  api_key: { is_active: boolean; last_used_at: string | null } | null
  wallet_balance: number
  created_at: string
  updated_at: string
  stats: {
    vin_lookups_success: number
    vin_lookups_failed: number
    vin_lookups_total: number
    lookup_success_rate_percent: number | null
    credits_spent_on_vin_lookups: number
  }
  recent_logs: Array<{
    _id: string
    vin: string
    status: Outcome
    ip?: string
    error?: { message?: string; status_code?: number }
    created_at: string
  }>
  recent_transactions: Array<{
    _id: string
    type: TxType
    amount: number
    balance_after: number
    description: string
    vin?: string
    status: Outcome
    created_at: string
  }>
}

// ----- transactions -----
export interface TransactionRow {
  id: string
  user: Ref<UserSummary>
  type: TxType
  amount: number
  balance_before: number
  balance_after: number
  description: string
  vin?: string
  status: Outcome
  created_at: string
}

export interface TransactionsPage extends Paginated {
  transactions: TransactionRow[]
}

export interface WalletAdjustPayload {
  type: TxType
  amount: number
  reason: string
}

// ----- VIN lookup logs -----
export interface LogRow {
  id: string
  user: Ref<UserSummary>
  vin: string
  status: Outcome
  ip?: string
  error?: { message?: string; status_code?: number }
  created_at: string
}

export interface LogsPage extends Paginated {
  logs: LogRow[]
}

// ----- VIN cache -----
export interface CacheEntry {
  id: string
  vin: string
  make: string | null
  model: string | null
  year: string | null
  hit_count: number
  last_accessed_at: string
  created_at: string
}

export interface CachePage extends Paginated {
  entries: CacheEntry[]
}

// ----- fees -----
export type FeeType = 'flat' | 'percent'
export type FeeCode = 'vin'

/** Which fee types each code supports. Mirrors the backend rules. */
export const FEE_CODES: Record<FeeCode, { label: string; types: FeeType[] }> = {
  vin: { label: 'VIN lookup', types: ['flat'] },
}

export interface Fee {
  id: string
  code: FeeCode
  name: string
  type: FeeType
  amount: number
  max: number | null
  scope: 'platform' | 'user'
  user: Ref<UserSummary> | null
  created_at: string
  updated_at: string
}

export interface FeesPage extends Paginated {
  fees: Fee[]
}

export interface CreateFeePayload {
  user: string | null
  code: FeeCode
  name: string
  type: FeeType
  amount: number
  max?: number
}

export interface UpdateFeePayload {
  name?: string
  type?: FeeType
  amount?: number
  max?: number | null
}

// ----- admins -----
export interface AdminRow extends AdminSummary {
  is_active: boolean
  is_locked: boolean
  created_at: string
}

export interface AdminsPage extends Paginated {
  admins: AdminRow[]
}

export interface CreateAdminPayload {
  first_name: string
  last_name: string
  email: string
  password: string
}

export interface UpdateAdminPayload {
  first_name?: string
  last_name?: string
  email?: string
}