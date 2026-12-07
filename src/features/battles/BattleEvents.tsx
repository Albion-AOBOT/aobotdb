import { Link } from '@tanstack/react-router'
import { useInfiniteQuery } from '@tanstack/react-query'

import { listEvents } from '../../server/aobot/gameinfo.functions'
import { t } from '../../shared/i18n'
import { areaLabel, roleLabel } from '../../shared/i18n/labels'
import { Badge } from '../../shared/ui/Badge'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { Icon } from '../../shared/ui/Icon'
import { LoadMore } from '../../shared/ui/LoadMore'
import { formatDateTime, formatKd, formatNumber } from '../../shared/ui/format'
import { SectionHeader } from '../../shared/ui/SectionHeader'
import type { BattleView, GameEventView } from '../../shared/view-types'
import { buildBattleParticipantStats } from './aggregate'
import type { BattleParticipantStatsView } from './aggregate'

function PlayerLink({ uid, name }: { uid?: string; name?: string }) {
  if (!uid) {
    return <span>{t('common.dash')}</span>
  }
  return (
    <Link className="font-bold underline underline-offset-4" params={{ uid }} to="/players/$uid">
      {name || uid}
    </Link>
  )
}

const statColumns: TableColumn<BattleParticipantStatsView>[] = [
  {
    id: 'name',
    header: t('column.player'),
    accessorKey: 'name',
    cell: ({ row }) => <PlayerLink name={row.original.name} uid={row.original.uid} />,
  },
  {
    id: 'guild',
    header: t('column.groups'),
    enableSorting: false,
    accessorFn: (stat) => [stat.guildName, stat.allianceName].filter(Boolean).join(' / '),
    cell: ({ row }) => (
      <span className="text-muted-fg">
        {row.original.guildName ?? t('common.dash')}
        {row.original.allianceName ? ` / ${row.original.allianceName}` : ''}
      </span>
    ),
  },
  {
    id: 'kills',
    numeric: true,
    header: t('column.kills'),
    accessorFn: (stat) => Number(stat.kills),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.kills)}</span>
    ),
  },
  {
    id: 'deaths',
    numeric: true,
    header: t('column.deaths'),
    accessorFn: (stat) => Number(stat.deaths),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.deaths)}</span>
    ),
  },
  {
    id: 'kd',
    numeric: true,
    header: t('column.kd'),
    enableSorting: false,
    accessorFn: (stat) => formatKd(stat.kills, stat.deaths),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {formatKd(row.original.kills, row.original.deaths)}
      </span>
    ),
  },
  {
    id: 'killFame',
    numeric: true,
    header: t('column.killFame'),
    accessorFn: (stat) => Number(stat.killFame),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.killFame)}</span>
    ),
  },
  {
    id: 'damage',
    numeric: true,
    header: t('column.damage'),
    accessorFn: (stat) => Number(stat.damage),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.damage)}</span>
    ),
  },
  {
    id: 'healing',
    numeric: true,
    header: t('column.healing'),
    accessorFn: (stat) => Number(stat.healing),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.healing)}</span>
    ),
  },
  {
    id: 'roles',
    header: t('column.role'),
    enableSorting: false,
    accessorFn: (stat) => stat.roles.join(', '),
    cell: ({ row }) =>
      row.original.roles.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {row.original.roles.map((role) => (
            <Badge key={role} tone="info">
              {roleLabel(role)}
            </Badge>
          ))}
        </div>
      ) : (
        <span className="text-muted-fg">{t('common.dash')}</span>
      ),
  },
]

function BattleTimeline({ events }: { events: GameEventView[] }) {
  const sorted = [...events].sort((left, right) =>
    (left.occurredAt ?? '').localeCompare(right.occurredAt ?? ''),
  )

  return (
    <ol className="space-y-2">
      {sorted.map((event) => (
        <li
          className="flex flex-wrap items-center gap-3 rounded-lg border-2 border-ink/30 bg-surface p-3 text-sm"
          key={event.eventId}
        >
          <span className="w-36 shrink-0 tabular-nums text-muted-fg">
            {formatDateTime(event.occurredAt)}
          </span>
          <span className="inline-flex items-center gap-1 font-bold">
            <PlayerLink name={event.killer?.name} uid={event.killer?.uid} />
            <Icon name="arrow-right" size={14} />
            <PlayerLink name={event.victim?.name} uid={event.victim?.uid} />
          </span>
          <span className="tabular-nums">
            {t('common.fameValue', { value: formatNumber(event.totalVictimKillFame) })}
          </span>
          {event.location ? <Badge tone="alliance">{areaLabel(event.location)}</Badge> : null}
          <Badge tone="neutral">{t('common.people', { count: event.participants.length })}</Badge>
          <Link
            className="ml-auto text-xs font-bold underline underline-offset-4"
            params={{ eventId: event.eventId }}
            search={{ at: event.occurredAt ?? '' }}
            to="/kills/$eventId"
          >
            {t('common.detail')}
          </Link>
        </li>
      ))}
    </ol>
  )
}

function RoleSummary({ events }: { events: GameEventView[] }) {
  const counts = new Map<string, number>()
  for (const event of events) {
    const entries = event.participants.length > 0 ? event.participants : event.groupMembers
    for (const entry of entries) {
      if (entry.role) {
        counts.set(entry.role, (counts.get(entry.role) ?? 0) + 1)
      }
    }
  }

  if (counts.size === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-bold">{t('battles.roles')}</span>
      {[...counts.entries()].map(([role, count]) => (
        <Badge key={role} tone="highlight">
          {t('battles.roleBadge', { role: roleLabel(role), count })}
        </Badge>
      ))}
    </div>
  )
}

export function BattleEvents({
  battle,
  events,
  nextCursor,
}: {
  battle: BattleView
  events: GameEventView[]
  nextCursor?: string
}) {
  const query = useInfiniteQuery({
    queryKey: ['battle-events', battle.id],
    queryFn: ({ pageParam }) =>
      listEvents({ data: { battleId: battle.id, limit: 51, cursor: pageParam } }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor,
    initialData: {
      pages: [{ items: events, nextCursor }],
      pageParams: [undefined as string | undefined],
    },
  })
  const allEvents = query.data.pages.flatMap((page) => page.items)
  const stats = buildBattleParticipantStats(battle, allEvents)

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <SectionHeader
          title={t('battles.participants')}
          description={t('battles.participantsDescription')}
        />
        <DataTable
          caption={t('column.captionBattleParticipants')}
          columns={statColumns}
          data={stats}
          initialSorting={[{ id: 'damage', desc: true }]}
        />
      </section>

      <section className="space-y-3">
        <SectionHeader
          title={t('battles.timeline')}
          description={t('battles.timelineDescription')}
          action={<RoleSummary events={allEvents} />}
        />
        {allEvents.length === 0 ? (
          <EmptyState
            title={t('battles.noEventsTitle')}
            description={t('battles.noEventsDescription')}
          />
        ) : (
          <>
            <BattleTimeline events={allEvents} />
            <LoadMore
              count={allEvents.length}
              hasMore={query.hasNextPage}
              loading={query.isFetchingNextPage}
              onLoadMore={() => query.fetchNextPage()}
            />
          </>
        )}
      </section>
    </div>
  )
}
