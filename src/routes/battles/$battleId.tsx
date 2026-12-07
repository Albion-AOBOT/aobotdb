import { Link, createFileRoute } from '@tanstack/react-router'

import { BattleEvents } from '../../features/battles'
import type { BattleAllianceView, BattleGuildView } from '../../shared/view-types'
import { getBattle, listEvents } from '../../server/aobot/gameinfo.functions'
import { t } from '../../shared/i18n'
import { settle } from '../../shared/settle'
import { Badge } from '../../shared/ui/Badge'
import { CopyButton } from '../../shared/ui/CopyButton'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { ErrorState } from '../../shared/ui/ErrorState'
import { FavoriteButton } from '../../shared/ui/FavoriteButton'
import { LoadingState } from '../../shared/ui/LoadingState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { SectionHeader } from '../../shared/ui/SectionHeader'
import { StatCard } from '../../shared/ui/StatCard'
import { formatDateTime, formatNumber } from '../../shared/ui/format'

const guildColumns: TableColumn<BattleGuildView>[] = [
  {
    id: 'name',
    header: t('column.guild'),
    accessorKey: 'name',
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.id }}
        to="/guilds/$uid"
      >
        {row.original.name || row.original.id}
      </Link>
    ),
  },
  {
    id: 'alliance',
    header: t('column.alliance'),
    enableSorting: false,
    accessorFn: (guild) => guild.allianceName || guild.allianceId,
    cell: ({ row }) =>
      row.original.allianceId ? (
        <Link
          className="underline underline-offset-4"
          params={{ uid: row.original.allianceId }}
          to="/alliances/$uid"
        >
          {row.original.allianceName || row.original.allianceId}
        </Link>
      ) : (
        <span className="text-muted-fg">{t('common.dash')}</span>
      ),
  },
  {
    id: 'kills',
    numeric: true,
    header: t('column.kills'),
    accessorFn: (guild) => Number(guild.kills),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.kills)}</span>
    ),
  },
  {
    id: 'deaths',
    numeric: true,
    header: t('column.deaths'),
    accessorFn: (guild) => Number(guild.deaths),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.deaths)}</span>
    ),
  },
  {
    id: 'killFame',
    numeric: true,
    header: t('column.killFame'),
    accessorFn: (guild) => Number(guild.killFame),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.killFame)}</span>
    ),
  },
]

const allianceColumns: TableColumn<BattleAllianceView>[] = [
  {
    id: 'name',
    header: t('column.alliance'),
    accessorKey: 'name',
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.id }}
        to="/alliances/$uid"
      >
        {row.original.name || row.original.id}
      </Link>
    ),
  },
  {
    id: 'kills',
    numeric: true,
    header: t('column.kills'),
    accessorFn: (alliance) => Number(alliance.kills),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.kills)}</span>
    ),
  },
  {
    id: 'deaths',
    numeric: true,
    header: t('column.deaths'),
    accessorFn: (alliance) => Number(alliance.deaths),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.deaths)}</span>
    ),
  },
  {
    id: 'killFame',
    numeric: true,
    header: t('column.killFame'),
    accessorFn: (alliance) => Number(alliance.killFame),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.killFame)}</span>
    ),
  },
]

export const Route = createFileRoute('/battles/$battleId')({
  loader: async ({ params }) => {
    const battle = await getBattle({ data: { battleId: params.battleId } })
    const events = await settle(
      listEvents({ data: { battleId: params.battleId, limit: 51 } }),
    )
    return { battle, events }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData ? t('battles.detailTitle', { id: loaderData.battle.id }) : t('battles.title')} · ${t('common.app')}`,
      },
      { name: 'description', content: t('battles.participantsDescription') },
    ],
  }),
  component: BattlePage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function BattlePage() {
  const { battle, events } = Route.useLoaderData()
  const href = `/battles/${battle.id}`

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('battles.detailEyebrow')}
        title={t('battles.detailTitle', { id: battle.id })}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{t('battles.started', { time: formatDateTime(battle.startTime) })}</span>
            <span>·</span>
            <span>{t('battles.ended', { time: formatDateTime(battle.endTime) })}</span>
            {battle.timeout ? <Badge tone="neutral">{battle.timeout}</Badge> : null}
          </span>
        }
        actions={
          <>
            <FavoriteButton
              href={href}
              id={battle.id}
              kind="battle"
              name={t('battles.detailTitle', { id: battle.id })}
            />
            <CopyButton value={href} />
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label={t('stat.kills')} surface="accent" value={formatNumber(battle.totalKills)} />
        <StatCard label={t('stat.fame')} surface="highlight" value={formatNumber(battle.totalFame)} />
        <StatCard label={t('stat.players')} value={formatNumber(battle.players.length)} />
        <StatCard label={t('stat.guilds')} value={formatNumber(battle.guilds.length)} />
        <StatCard label={t('stat.alliances')} value={formatNumber(battle.alliances.length)} />
      </div>

      <div className="space-y-6">
        <section className="space-y-3">
          <SectionHeader title={t('battles.guildSituation')} />
          <DataTable
            caption={t('battles.guildSituation')}
            columns={guildColumns}
            data={battle.guilds}
            empty={<p className="text-sm text-muted-fg">{t('battles.noGuildSituation')}</p>}
            initialSorting={[{ id: 'kills', desc: true }]}
          />
        </section>
        <section className="space-y-3">
          <SectionHeader title={t('battles.allianceSituation')} />
          <DataTable
            caption={t('battles.allianceSituation')}
            columns={allianceColumns}
            data={battle.alliances}
            empty={<p className="text-sm text-muted-fg">{t('battles.noAllianceSituation')}</p>}
            initialSorting={[{ id: 'kills', desc: true }]}
          />
        </section>
      </div>

      {events.ok ? null : <ErrorState error={events.error} />}
      <BattleEvents
        battle={battle}
        events={events.ok ? events.value.items : []}
        nextCursor={events.ok ? events.value.nextCursor : undefined}
      />
    </div>
  )
}
