import { Link } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { Card } from '../../shared/ui/Card'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { formatDateTime, formatNumber } from '../../shared/ui/format'
import { SectionHeader } from '../../shared/ui/SectionHeader'
import type { Settled } from '../../shared/settle'
import type { GuildHistoryRecordView, MembershipHistoryView } from '../../shared/view-types'

const columns: TableColumn<GuildHistoryRecordView>[] = [
  {
    id: 'guild',
    header: t('column.guild'),
    accessorFn: (record) => record.guildName ?? record.guildUid,
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.guildUid }}
        to="/guilds/$uid"
      >
        {row.original.guildName ?? row.original.guildUid}
      </Link>
    ),
  },
  {
    id: 'memberCount',
    numeric: true,
    header: t('column.members'),
    accessorFn: (record) => Number(record.memberCount ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.memberCount)}</span>
    ),
  },
  {
    id: 'joinedAt',
    header: t('column.joinedAt'),
    accessorFn: (record) => record.joinedAt ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.joinedAt)}</span>
    ),
  },
  {
    id: 'leftAt',
    header: t('column.leftAt'),
    accessorFn: (record) => record.leftAt ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.leftAt)}</span>
    ),
  },
  {
    id: 'leaveReason',
    header: t('column.leaveReason'),
    accessorFn: (record) => record.leaveReason,
    cell: ({ row }) => (
      <span>{row.original.leaveReason}</span>
    ),
  },
  {
    id: 'lastSeenAt',
    header: t('column.lastSeenAt'),
    accessorFn: (record) => record.lastSeenAt ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.lastSeenAt)}</span>
    ),
  },
]

export function MembershipHistory({ result }: { result: Settled<MembershipHistoryView> }) {
  if (!result.ok) {
    return <ErrorState error={result.error} />
  }

  const current = result.value.currentGuild

  return (
    <section className="space-y-4">
      <SectionHeader title={t('player.guildHistory')} />
      <Card className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-fg">
          {t('player.currentGuild')}
        </p>
        {current ? (
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-fg">{t('column.guild')}</dt>
              <dd className="font-bold">
                <Link
                  className="underline underline-offset-4"
                  params={{ uid: current.guildUid }}
                  to="/guilds/$uid"
                >
                  {current.guildName}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-fg">{t('column.alliance')}</dt>
              <dd>
                {current.allianceName ?? t('common.dash')}
                {current.allianceTag ? ` [${current.allianceTag}]` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-fg">{t('column.members')}</dt>
              <dd className="tabular-nums">{formatNumber(current.memberCount)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-fg">{t('player.joinedAt')}</dt>
              <dd>{formatDateTime(current.joinedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-fg">{t('player.lastSeenAt')}</dt>
              <dd>{formatDateTime(current.lastSeenAt)}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-fg">{t('player.noCurrentGuild')}</p>
        )}
      </Card>

      <DataTable
        caption={t('column.captionGuildHistory')}
        columns={columns}
        data={result.value.history}
        empty={
          <EmptyState
            title={t('player.noHistoryTitle')}
            description={t('player.noHistoryDescription')}
          />
        }
        initialSorting={[{ id: 'joinedAt', desc: true }]}
        pageSize={20}
      />
    </section>
  )
}
