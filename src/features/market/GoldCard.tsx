import { t } from '../../shared/i18n'
import { Card } from '../../shared/ui/Card'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { StatCard } from '../../shared/ui/StatCard'
import { formatDateTime, formatNumber } from '../../shared/ui/format'
import type { GoldPointView } from '../../shared/view-types'

const columns: TableColumn<GoldPointView>[] = [
  {
    id: 'timestamp',
    header: t('column.time'),
    accessorFn: (point) => point.timestamp ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.timestamp)}</span>
    ),
  },
  {
    id: 'price',
    numeric: true,
    header: t('column.price'),
    accessorFn: (point) => Number(point.price),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.price)}</span>
    ),
  },
]

function Sparkline({ points }: { points: GoldPointView[] }) {
  const prices = points.map((point) => Number(point.price)).filter(Number.isFinite)
  if (prices.length < 2) {
    return null
  }
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const span = max - min || 1
  const coords = prices.map((price, index) => {
    const x = (index / (prices.length - 1)) * 600
    const y = 150 - ((price - min) / span) * 140
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })

  return (
    <svg
      aria-label={t('gold.sparklineLabel')}
      className="h-40 w-full"
      preserveAspectRatio="none"
      role="img"
      viewBox="0 0 600 160"
    >
      <polyline
        className="stroke-accent"
        fill="none"
        points={coords.join(' ')}
        strokeWidth={3}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function GoldCard({ points }: { points: GoldPointView[] }) {
  const sorted = [...points].sort((left, right) =>
    (left.timestamp ?? '').localeCompare(right.timestamp ?? ''),
  )
  const prices = sorted.map((point) => Number(point.price)).filter(Number.isFinite)

  if (sorted.length === 0 || prices.length === 0) {
    return (
      <EmptyState
        title={t('gold.emptyTitle')}
        description={t('gold.emptyDescription')}
      />
    )
  }

  const latest = sorted[sorted.length - 1]
  const min = Math.min(...prices)
  const max = Math.max(...prices)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label={t('gold.latest')}
          surface="accent"
          value={formatNumber(latest?.price)}
        />
        <StatCard label={t('gold.min')} value={formatNumber(min)} />
        <StatCard label={t('gold.max')} value={formatNumber(max)} />
      </div>
      <Card className="p-4">
        <Sparkline points={sorted} />
      </Card>
      <DataTable
        caption={t('column.captionGold')}
        columns={columns}
        data={[...sorted].reverse().slice(0, 30)}
        initialSorting={[{ id: 'timestamp', desc: true }]}
      />
    </div>
  )
}
