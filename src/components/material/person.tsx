import { Link } from 'react-router-dom'
import type { Ref, UserSummary } from '@/api/types'
import { fullName } from '@/utils'

function isSummary(p: Ref<UserSummary>): p is UserSummary {
  return 'email' in p
}

/** Name over email. Falls back gracefully when the record no longer exists. */
export function PersonCell({
  person,
  linkToUser,
}: {
  person: Ref<UserSummary> | null | undefined
  linkToUser?: boolean
}) {
  if (!person) return <span className="text-gray-400">—</span>

  if (!isSummary(person)) {
    return <span className="text-gray-400">Deleted record</span>
  }

  const body = (
    <>
      <span className="block text-sm font-medium text-gray-900">{fullName(person)}</span>
      <span className="block text-xs text-gray-500">{person.email}</span>
    </>
  )

  return linkToUser ? (
    <Link
      to={`/users/${person.id}`}
      className="block hover:underline"
      onClick={e => e.stopPropagation()}
    >
      {body}
    </Link>
  ) : (
    <div>{body}</div>
  )
}