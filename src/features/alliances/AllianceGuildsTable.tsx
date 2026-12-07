import { Link } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'

type AllianceGuild = { uid: string; name: string }

const columns: TableColumn<AllianceGuild>[] = [
  {
    id: 'name',
    header: t('column.guild'),
    accessorKey: 'name',
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.uid }}
        to="/guilds/$uid"
      >
        {row.original.name || row.original.uid}
      </Link>
    ),
  },
  {
    id: 'uid',
    header: t('column.id'),
    accessorKey: 'uid',
    cell: ({ row }) => <span className="font-mono text-xs text-muted-fg">{row.original.uid}</span>,
  },
]

export function AllianceGuildsTable({ guilds }: { guilds: AllianceGuild[] }) {
  return (
    <DataTable
      caption={t('column.captionAllianceGuilds')}
      columns={columns}
      data={guilds}
      empty={
        <EmptyState
          title={t('alliance.emptyGuildsTitle')}
          description={t('alliance.emptyGuildsDescription')}
        />
      }
      initialSorting={[{ id: 'name', desc: false }]}
    />
  )
}
