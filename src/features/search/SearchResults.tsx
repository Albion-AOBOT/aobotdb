import { Link } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { Badge } from '../../shared/ui/Badge'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { formatNumber } from '../../shared/ui/format'
import { SectionHeader } from '../../shared/ui/SectionHeader'
import type { AllianceView, GuildView, PlayerView, SearchView } from '../../shared/view-types'

const playerColumns: TableColumn<PlayerView>[] = [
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
    id: 'guild',
    header: t('column.guild'),
    enableSorting: false,
    accessorFn: (player) => player.guildName ?? '',
    cell: ({ row }) =>
      row.original.guildUid ? (
        <Link
          className="underline underline-offset-4"
          params={{ uid: row.original.guildUid }}
          to="/guilds/$uid"
        >
          {row.original.guildName ?? row.original.guildUid}
        </Link>
      ) : (
        <span className="text-muted-fg">{t('common.dash')}</span>
      ),
  },
  {
    id: 'alliance',
    header: t('column.alliance'),
    enableSorting: false,
    accessorFn: (player) => player.allianceName ?? '',
    cell: ({ row }) => (
      <span className="text-muted-fg">
        {row.original.allianceName ?? t('common.dash')}
        {row.original.allianceTag ? ` [${row.original.allianceTag}]` : ''}
      </span>
    ),
  },
  {
    id: 'killFame',
    numeric: true,
    header: t('column.killFame'),
    accessorFn: (player) => Number(player.killFame),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.killFame)}</span>
    ),
  },
  {
    id: 'deathFame',
    numeric: true,
    header: t('column.deathFame'),
    accessorFn: (player) => Number(player.deathFame),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.deathFame)}</span>
    ),
  },
]

const guildColumns: TableColumn<GuildView>[] = [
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
        {row.original.name}
      </Link>
    ),
  },
  {
    id: 'alliance',
    header: t('column.alliance'),
    enableSorting: false,
    accessorFn: (guild) => guild.allianceName ?? '',
    cell: ({ row }) => (
      <span className="text-muted-fg">
        {row.original.allianceName ?? t('common.dash')}
        {row.original.allianceTag ? ` [${row.original.allianceTag}]` : ''}
      </span>
    ),
  },
  {
    id: 'members',
    numeric: true,
    header: t('column.members'),
    accessorFn: (guild) => Number(guild.memberCount ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.memberCount)}</span>
    ),
  },
  {
    id: 'killFame',
    numeric: true,
    header: t('column.killFame'),
    accessorFn: (guild) => Number(guild.killFame ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.killFame)}</span>
    ),
  },
]

const allianceColumns: TableColumn<AllianceView>[] = [
  {
    id: 'name',
    header: t('column.alliance'),
    accessorFn: (alliance) => alliance.name ?? alliance.uid,
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.uid }}
        to="/alliances/$uid"
      >
        {row.original.name ?? t('alliance.title', { uid: row.original.uid })}
      </Link>
    ),
  },
  {
    id: 'tag',
    header: t('column.tag'),
    enableSorting: false,
    accessorFn: (alliance) => alliance.tag ?? '',
    cell: ({ row }) =>
      row.original.tag ? (
        <Badge tone="alliance">{row.original.tag}</Badge>
      ) : (
        <span className="text-muted-fg">{t('common.dash')}</span>
      ),
  },
  {
    id: 'numPlayers',
    numeric: true,
    header: t('column.members'),
    accessorFn: (alliance) => Number(alliance.numPlayers ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.numPlayers)}</span>
    ),
  },
]

export function SearchResults({ result }: { result: SearchView }) {
  const total = result.players.length + result.guilds.length + result.alliances.length

  if (total === 0) {
    return (
      <EmptyState title={t('search.emptyTitle')} description={t('search.emptyDescription')} />
    )
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <SectionHeader title={t('search.sectionPlayers', { count: result.players.length })} />
        <DataTable
          caption={t('search.sectionPlayers', { count: result.players.length })}
          columns={playerColumns}
          data={result.players}
          empty={<p className="p-4 text-sm text-muted-fg">{t('search.noPlayers')}</p>}
        />
      </section>

      <section className="space-y-3">
        <SectionHeader title={t('search.sectionGuilds', { count: result.guilds.length })} />
        <DataTable
          caption={t('search.sectionGuilds', { count: result.guilds.length })}
          columns={guildColumns}
          data={result.guilds}
          empty={<p className="p-4 text-sm text-muted-fg">{t('search.noGuilds')}</p>}
        />
      </section>

      <section className="space-y-3">
        <SectionHeader title={t('search.sectionAlliances', { count: result.alliances.length })} />
        <DataTable
          caption={t('search.sectionAlliances', { count: result.alliances.length })}
          columns={allianceColumns}
          data={result.alliances}
          empty={<p className="p-4 text-sm text-muted-fg">{t('search.noAlliances')}</p>}
        />
        <p className="text-xs text-muted-fg">{t('search.allianceNote')}</p>
      </section>
    </div>
  )
}
