import { Link } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { formatDateTime, formatNumber } from '../../shared/ui/format'
import type { Settled } from '../../shared/settle'
import type { DeathEventView } from '../../shared/view-types'

function buildColumns(mode: 'kill' | 'death'): TableColumn<DeathEventView>[] {
  return [
    {
      id: 'occurredAt',
      header: t('column.time'),
      accessorFn: (event) => event.occurredAt ?? '',
      cell: ({ row }) => (
        <span className="whitespace-nowrap">{formatDateTime(row.original.occurredAt)}</span>
      ),
    },
    {
      id: 'opponent',
      header: mode === 'kill' ? t('column.killed') : t('column.killer'),
      enableSorting: false,
      accessorFn: (event) => (mode === 'kill' ? event.victim?.name : event.killer?.name) ?? '',
      cell: ({ row }) => {
        const opponent = mode === 'kill' ? row.original.victim : row.original.killer
        if (!opponent?.uid) {
          return <span className="text-muted-fg">{t('common.dash')}</span>
        }
        return (
          <Link
            className="font-bold underline underline-offset-4"
            params={{ uid: opponent.uid }}
            to="/players/$uid"
          >
            {opponent.name}
          </Link>
        )
      },
    },
    {
      id: 'fame',
      numeric: true,
      header: t('column.fame'),
      accessorFn: (event) => Number(event.totalVictimKillFame),
      cell: ({ row }) => (
        <span className="block text-right tabular-nums">
          {formatNumber(row.original.totalVictimKillFame)}
        </span>
      ),
    },
    {
      id: 'participants',
      numeric: true,
      header: t('kills.statParticipants'),
      accessorFn: (event) => Number(event.numberOfParticipants ?? 0),
      cell: ({ row }) => (
        <span className="block text-right tabular-nums">
          {formatNumber(row.original.numberOfParticipants)}
        </span>
      ),
    },
    {
      id: 'detail',
      header: t('column.detail'),
      enableSorting: false,
      accessorFn: (event) => event.eventId,
      cell: ({ row }) => (
        <Link
          className="text-xs font-bold underline underline-offset-4"
          params={{ eventId: row.original.eventId }}
          search={{ at: row.original.occurredAt ?? '' }}
          to="/kills/$eventId"
        >
          {t('common.open')}
        </Link>
      ),
    },
  ]
}

export function DeathEventsTable({
  result,
  mode,
}: {
  result: Settled<DeathEventView[]>
  mode: 'kill' | 'death'
}) {
  if (!result.ok) {
    return <ErrorState error={result.error} />
  }

  return (
    <DataTable
      caption={
        mode === 'kill' ? t('column.captionPlayerKills') : t('column.captionPlayerDeaths')
      }
      columns={buildColumns(mode)}
      data={result.value}
      empty={
        <EmptyState
          title={
            mode === 'kill' ? t('player.emptyKillsTitle') : t('player.emptyDeathsTitle')
          }
          description={t('player.emptyEventsDescription')}
        />
      }
      initialSorting={[{ id: 'occurredAt', desc: true }]}
    />
  )
}
