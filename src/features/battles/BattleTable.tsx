import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { t } from '../../shared/i18n'
import { Badge } from '../../shared/ui/Badge'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { formatDateTime, formatNumber } from '../../shared/ui/format'
import type { BattleView } from '../../shared/view-types'

function sides(battle: BattleView): string[] {
  return [
    ...battle.guilds.map((guild) => guild.name),
    ...battle.alliances.map((alliance) => alliance.name),
  ]
    .filter(Boolean)
    .slice(0, 3)
}

const columns: TableColumn<BattleView>[] = [
  {
    id: 'id',
    header: t('column.id'),
    accessorKey: 'id',
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ battleId: row.original.id }}
        to="/battles/$battleId"
      >
        #{row.original.id}
      </Link>
    ),
  },
  {
    id: 'startTime',
    header: t('column.startTime'),
    accessorFn: (battle) => battle.startTime ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.startTime)}</span>
    ),
  },
  {
    id: 'sides',
    header: t('column.sides'),
    enableSorting: false,
    accessorFn: sides,
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {sides(row.original).map((name) => (
          <Badge key={name}>{name}</Badge>
        ))}
      </div>
    ),
  },
  {
    id: 'totalKills',
    numeric: true,
    header: t('column.kills'),
    accessorFn: (battle) => Number(battle.totalKills),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.totalKills)}</span>
    ),
  },
  {
    id: 'totalFame',
    numeric: true,
    header: t('column.fame'),
    accessorFn: (battle) => Number(battle.totalFame),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.totalFame)}</span>
    ),
  },
  {
    id: 'players',
    numeric: true,
    header: t('column.players'),
    accessorFn: (battle) => battle.players.length,
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{row.original.players.length}</span>
    ),
  },
  {
    id: 'groups',
    numeric: true,
    header: t('column.groups'),
    enableSorting: false,
    accessorFn: (battle) => `${battle.guilds.length}/${battle.alliances.length}`,
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {row.original.guilds.length} / {row.original.alliances.length}
      </span>
    ),
  },
]

export function BattleTable({ battles, empty }: { battles: BattleView[]; empty?: ReactNode }) {
  return (
    <DataTable
      caption={t('column.captionBattles')}
      columns={columns}
      data={battles}
      empty={
        empty ?? (
          <EmptyState title={t('battles.emptyTitle')} description={t('battles.emptyDescription')} />
        )
      }
      initialSorting={[{ id: 'startTime', desc: true }]}
    />
  )
}
