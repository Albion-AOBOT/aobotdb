import { Link } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { Badge } from '../../shared/ui/Badge'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { formatDateTime, formatKd, formatNumber } from '../../shared/ui/format'
import type { Settled } from '../../shared/settle'
import type { GuildMemberView } from '../../shared/view-types'

const columns: TableColumn<GuildMemberView>[] = [
  {
    id: 'name',
    header: t('column.player'),
    accessorKey: 'name',
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.uid }}
        to="/players/$uid"
      >
        {row.original.name}
      </Link>
    ),
  },
  {
    id: 'alliance',
    header: t('column.alliance'),
    enableSorting: false,
    accessorFn: (member) => member.allianceName ?? '',
    cell: ({ row }) =>
      row.original.allianceName ? (
        <span className="flex items-center gap-1">
          <span>{row.original.allianceName}</span>
          {row.original.allianceTag ? (
            <Badge tone="alliance">{row.original.allianceTag}</Badge>
          ) : null}
        </span>
      ) : (
        <span className="text-muted-fg">{t('common.dash')}</span>
      ),
  },
  {
    id: 'killFame',
    numeric: true,
    header: t('column.killFame'),
    accessorFn: (member) => Number(member.killFame ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.killFame)}</span>
    ),
  },
  {
    id: 'deathFame',
    numeric: true,
    header: t('column.deathFame'),
    accessorFn: (member) => Number(member.deathFame ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.deathFame)}</span>
    ),
  },
  {
    id: 'kd',
    numeric: true,
    header: t('column.kd'),
    enableSorting: false,
    accessorFn: (member) => formatKd(member.killFame ?? '0', member.deathFame ?? '0'),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {formatKd(row.original.killFame ?? '0', row.original.deathFame ?? '0')}
      </span>
    ),
  },
  {
    id: 'profileUpdatedAt',
    header: t('column.profileUpdatedAt'),
    accessorFn: (member) => member.profileUpdatedAt ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.profileUpdatedAt)}</span>
    ),
  },
]

export function GuildMembersTable({ result }: { result: Settled<GuildMemberView[]> }) {
  if (!result.ok) {
    return <ErrorState error={result.error} />
  }

  return (
    <DataTable
      caption={t('column.captionGuildMembers')}
      columns={columns}
      data={result.value}
      empty={
        <EmptyState
          title={t('guild.emptyMembersTitle')}
          description={t('guild.emptyMembersDescription')}
        />
      }
      initialSorting={[{ id: 'killFame', desc: true }]}
      pageSize={20}
    />
  )
}
