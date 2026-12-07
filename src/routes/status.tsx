import { createFileRoute } from '@tanstack/react-router'

import { getGameInfoStatus } from '../server/aobot/gameinfo.functions'
import { getReadiness } from '../server/aobot/system.functions'
import { t } from '../shared/i18n'
import { settle } from '../shared/settle'
import type { QueueStatusView } from '../shared/view-types'
import { Badge } from '../shared/ui/Badge'
import { DataTable } from '../shared/ui/DataTable'
import type { TableColumn } from '../shared/ui/DataTable'
import { EmptyState } from '../shared/ui/EmptyState'
import { ErrorState } from '../shared/ui/ErrorState'
import { LoadingState } from '../shared/ui/LoadingState'
import { PageHeader } from '../shared/ui/PageHeader'
import { SectionHeader } from '../shared/ui/SectionHeader'
import { StatCard } from '../shared/ui/StatCard'
import { formatNumber } from '../shared/ui/format'

const queueColumns: TableColumn<QueueStatusView>[] = [
  {
    id: 'entityType',
    header: t('column.entity'),
    accessorKey: 'entityType',
    cell: ({ row }) => <span className="font-bold">{row.original.entityType}</span>,
  },
  {
    id: 'tier',
    numeric: true,
    header: t('column.tier'),
    accessorKey: 'tier',
    cell: ({ row }) => <span className="block text-right tabular-nums">{row.original.tier}</span>,
  },
  {
    id: 'total',
    numeric: true,
    header: t('column.total'),
    accessorFn: (entry) => Number(entry.total),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.total)}</span>
    ),
  },
  {
    id: 'due',
    numeric: true,
    header: t('column.due'),
    accessorFn: (entry) => Number(entry.due),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.due)}</span>
    ),
  },
]

function readinessBadge(ok: boolean) {
  return (
    <Badge tone={ok ? 'success' : 'danger'}>{ok ? t('status.ok') : t('status.error')}</Badge>
  )
}

export const Route = createFileRoute('/status')({
  loader: async () => {
    const [gameInfo, readiness] = await Promise.all([
      settle(getGameInfoStatus()),
      settle(getReadiness()),
    ])
    return { gameInfo, readiness }
  },
  head: () => ({
    meta: [
      { title: t('status.metaTitle') },
      { name: 'description', content: t('status.metaDescription') },
    ],
  }),
  component: StatusPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function StatusPage() {
  const { gameInfo, readiness } = Route.useLoaderData()

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('status.eyebrow')}
        title={t('status.title')}
        description={t('status.description')}
      />

      <section className="space-y-3">
        <SectionHeader title={t('status.readiness')} />
        {readiness.ok ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={t('status.ready')} value={readinessBadge(readiness.value.ready)} />
            <StatCard
              label={t('status.postgres')}
              value={readinessBadge(readiness.value.postgres)}
            />
            <StatCard
              label={t('status.warehouse')}
              value={readinessBadge(readiness.value.warehouse)}
            />
            <StatCard
              label={t('status.archiveCache')}
              value={readinessBadge(readiness.value.archiveCache)}
            />
          </div>
        ) : (
          <ErrorState error={readiness.error} />
        )}
      </section>

      <section className="space-y-3">
        <SectionHeader
          title={t('status.queue')}
          description={t('status.queueDescription')}
        />
        {gameInfo.ok ? (
          <DataTable
            caption={t('column.captionQueue')}
            columns={queueColumns}
            data={gameInfo.value.queue}
            empty={
              <EmptyState
                title={t('status.emptyQueueTitle')}
                description={t('status.emptyQueueDescription')}
              />
            }
            initialSorting={[{ id: 'due', desc: true }]}
          />
        ) : (
          <ErrorState error={gameInfo.error} />
        )}
      </section>
    </div>
  )
}
