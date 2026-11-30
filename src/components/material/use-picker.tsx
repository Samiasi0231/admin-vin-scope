
import { Search, X } from 'lucide-react'
import { useState } from 'react'
import { endpoints } from '@/api/endpoints'
import type { UserSummary, UsersPage } from '@/api/types'
import { useApi } from '@/api/hooks/use-api'
import { useDebounce } from '@/api/hooks/use-debounce'
import { buildUrl, fullName } from '@/utils'
import { FormInput } from './text-field'

interface UserPickerProps {
  value: UserSummary | null
  onChange: (user: UserSummary | null) => void
  label?: string
  error?: string
}

/** Search users by name or email and pick one. */
export function UserPicker({
  value,
  onChange,
  label = 'User',
  error,
}: UserPickerProps) {
  const [term, setTerm] = useState('')
  const search = useDebounce(term.trim())

  const { result, isLoading } = useApi<UsersPage>(
    search.length >= 2 && !value
      ? buildUrl(endpoints.users, { search, limit: 5 })
      : null,
    { skipErrorHandling: true },
  )

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-foreground">
        {label}
      </span>

      {value ? (
        <div className="flex items-center justify-between rounded-lg border border-border bg-gray-50 px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-900">
              {fullName(value)}
            </p>
            <p className="truncate text-xs text-gray-500">
              {value.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChange(null)}
            className="ml-2 rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            aria-label="Choose a different user"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-gray-400"
            />

            <FormInput
              className="pl-8"
              placeholder="Search by name or email"
              value={term}
              onChange={e => setTerm(e.target.value)}
            />
          </div>

          {search.length >= 2 && (
            <ul className="max-h-44 overflow-y-auto rounded-lg border border-border bg-white">
              {isLoading && (
                <li className="px-3 py-2 text-sm text-gray-500">
                  Searching…
                </li>
              )}

              {!isLoading && !result?.users.length && (
                <li className="px-3 py-2 text-sm text-gray-500">
                  No users found
                </li>
              )}

              {result?.users.map(u => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange({
                        id: u.id,
                        first_name: u.first_name,
                        last_name: u.last_name,
                        email: u.email,
                      })
                      setTerm('')
                    }}
                    className="block w-full px-3 py-2 text-left hover:bg-gray-50"
                  >
                    <span className="block text-sm font-medium text-gray-900">
                      {fullName(u)}
                    </span>

                    <span className="block text-xs text-gray-500">
                      {u.email}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  )
}
