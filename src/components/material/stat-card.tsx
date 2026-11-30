
import { Card, CardBody } from './card'

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
}

export default function StatCard({
  title,
  value,
  subtitle,
}: StatCardProps) {
  return (
    <Card>
      <CardBody className="py-5">
        <p className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
          {title}
        </p>

        <p className="text-2xl font-bold text-gray-900 tabular-nums">
          {value}
        </p>

        {subtitle && (
          <p className="mt-0.5 text-sm text-gray-400">
            {subtitle}
          </p>
        )}
      </CardBody>
    </Card>
  )
}
