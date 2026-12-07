import { Link, createFileRoute } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { areaLabel, eventTypeLabel, roleLabel } from '../../shared/i18n/labels'
import { stringParam } from '../../shared/search'
import type { CombatParticipantView, EventParticipantView } from '../../shared/view-types'
import { getEvent } from '../../server/aobot/gameinfo.functions'
import { Badge } from '../../shared/ui/Badge'
import { Card } from '../../shared/ui/Card'
import { CopyButton } from '../../shared/ui/CopyButton'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { EquipmentGrid } from '../../shared/ui/EquipmentGrid'
import { ErrorState } from '../../shared/ui/ErrorState'
import { FavoriteButton } from '../../shared/ui/FavoriteButton'
import { LoadingState } from '../../shared/ui/LoadingState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { SectionHeader } from '../../shared/ui/SectionHeader'
import { StatCard } from '../../shared/ui/StatCard'
import { formatDateTime, formatNumber } from '../../shared/ui/format'

const participantColumns: TableColumn<EventParticipantView>[] = [
  {
    id: 'name',
    header: t('column.player'),
    accessorFn: (entry) => entry.participant.name,
    cell: ({ row }) => (
      <Link
        className="font-bold underline underline-offset-4"
        params={{ uid: row.original.participant.uid }}
        to="/players/$uid"
      >
        {row.original.participant.name || row.original.participant.uid}
      </Link>
    ),
  },
  {
    id: 'guild',
    header: t('column.groups'),
    enableSorting: false,
    accessorFn: (entry) =>
      [entry.participant.guildName, entry.participant.allianceName].filter(Boolean).join(' / '),
    cell: ({ row }) => (
      <span className="text-muted-fg">
        {row.original.participant.guildName ?? t('common.dash')}
        {row.original.participant.allianceName
          ? ` / ${row.original.participant.allianceName}`
          : ''}
      </span>
    ),
  },
  {
    id: 'role',
    header: t('column.role'),
    accessorKey: 'role',
    cell: ({ row }) =>
      row.original.role ? (
        <Badge tone="info">{roleLabel(row.original.role)}</Badge>
      ) : (
        <span className="text-muted-fg">{t('common.dash')}</span>
      ),
  },
  {
    id: 'damage',
    numeric: true,
    header: t('column.damage'),
    accessorFn: (entry) => Number(entry.participant.damageDone ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {formatNumber(row.original.participant.damageDone)}
      </span>
    ),
  },
  {
    id: 'healing',
    numeric: true,
    header: t('column.healing'),
    accessorFn: (entry) => Number(entry.participant.supportHealingDone ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {formatNumber(row.original.participant.supportHealingDone)}
      </span>
    ),
  },
]

function ParticipantCard({
  title,
  tone,
  participant,
}: {
  title: string
  tone: 'accent' | 'info'
  participant?: CombatParticipantView
}) {
  if (!participant) {
    return (
      <Card className={tone === 'accent' ? 'space-y-2 border-t-4 border-t-accent' : 'space-y-2 border-t-4 border-t-info'}>
        <Badge tone={tone}>{title}</Badge>
        <p className="text-sm text-muted-fg">{t('kills.participantMissing')}</p>
      </Card>
    )
  }

  return (
    <Card className={tone === 'accent' ? 'space-y-3 border-t-4 border-t-accent' : 'space-y-3 border-t-4 border-t-info'}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={tone}>{title}</Badge>
        <Link
          className="font-display text-lg font-black underline underline-offset-4"
          params={{ uid: participant.uid }}
          to="/players/$uid"
        >
          {participant.name || participant.uid}
        </Link>
        {participant.guildUid ? (
          <Link
            className="text-sm font-bold underline underline-offset-4"
            params={{ uid: participant.guildUid }}
            to="/guilds/$uid"
          >
            {participant.guildName ?? participant.guildUid}
          </Link>
        ) : null}
        {participant.allianceName ? (
          <Badge tone="alliance">{participant.allianceName}</Badge>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <span>
          {t('column.killFame')}：{formatNumber(participant.killFame)}
        </span>
        <span>
          {t('column.deathFame')}：{formatNumber(participant.deathFame)}
        </span>
        <span>
          {t('column.damage')}：{formatNumber(participant.damageDone)}
        </span>
        <span>
          {t('column.healing')}：{formatNumber(participant.supportHealingDone)}
        </span>
      </div>
      <EquipmentGrid equipment={participant.equipment} inventory={participant.inventory} />
    </Card>
  )
}

export const Route = createFileRoute('/kills/$eventId')({
  validateSearch: (search: Record<string, unknown>) => ({
    at: stringParam(search.at),
  }),
  loaderDeps: ({ search }) => ({ at: search.at }),
  loader: async ({ params, deps }) =>
    getEvent({ data: { eventId: params.eventId, occurredAt: deps.at || undefined } }),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData ? t('kills.detailTitle', { id: loaderData.eventId }) : t('kills.title')} · ${t('common.app')}`,
      },
      { name: 'description', content: t('kills.metaDescription') },
    ],
  }),
  component: KillPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function KillPage() {
  const event = Route.useLoaderData()
  const href = `/kills/${event.eventId}${event.occurredAt ? `?at=${encodeURIComponent(event.occurredAt)}` : ''}`

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('kills.detailEyebrow')}
        title={t('kills.detailTitle', { id: event.eventId })}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{formatDateTime(event.occurredAt)}</span>
            {event.location ? <Badge tone="alliance">{areaLabel(event.location)}</Badge> : null}
            {event.battleId ? (
              <Link
                className="font-bold underline underline-offset-4"
                params={{ battleId: event.battleId }}
                to="/battles/$battleId"
              >
                {t('kills.battleLink', { id: event.battleId })}
              </Link>
            ) : null}
            {event.type ? <Badge tone="neutral">{eventTypeLabel(event.type)}</Badge> : null}
          </span>
        }
        actions={
          <>
            <FavoriteButton
              href={href}
              id={event.eventId}
              kind="kill"
              name={t('kills.detailTitle', { id: event.eventId })}
            />
            <CopyButton value={href} />
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label={t('kills.statKillFame')}
          surface="accent"
          value={formatNumber(event.totalVictimKillFame)}
        />
        <StatCard
          label={t('kills.statParticipants')}
          value={formatNumber(event.participants.length)}
        />
        <StatCard label={t('kills.statGroup')} value={formatNumber(event.groupMembers.length)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ParticipantCard participant={event.killer} title={t('kills.killer')} tone="accent" />
        <ParticipantCard participant={event.victim} title={t('kills.victim')} tone="info" />
      </div>

      <section className="space-y-3">
        <SectionHeader
          title={t('kills.participants')}
          description={t('kills.participantsDescription')}
        />
        <DataTable
          caption={t('column.captionEventParticipants')}
          columns={participantColumns}
          data={event.participants}
          empty={
            <EmptyState
              title={t('kills.noParticipantsTitle')}
              description={t('kills.noParticipantsDescription')}
            />
          }
          initialSorting={[{ id: 'damage', desc: true }]}
        />
      </section>

      {event.groupMembers.length > 0 ? (
        <section className="space-y-3">
          <SectionHeader title={t('kills.group')} />
          <DataTable
            caption={t('column.captionGroupMembers')}
            columns={participantColumns}
            data={event.groupMembers}
            initialSorting={[{ id: 'damage', desc: true }]}
          />
        </section>
      ) : null}
    </div>
  )
}
