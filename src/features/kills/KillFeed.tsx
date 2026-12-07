import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { t } from '../../shared/i18n'
import { areaLabel } from '../../shared/i18n/labels'
import { Badge } from '../../shared/ui/Badge'
import { Card } from '../../shared/ui/Card'
import { Icon } from '../../shared/ui/Icon'
import { EmptyState } from '../../shared/ui/EmptyState'
import { formatDateTime, formatNumber } from '../../shared/ui/format'
import type { GameEventView } from '../../shared/view-types'

function PlayerCell({
  uid,
  name,
  guildName,
  allianceName,
}: {
  uid?: string
  name?: string
  guildName?: string
  allianceName?: string
}) {
  return (
    <div className="min-w-0">
      {uid ? (
        <Link className="font-bold underline underline-offset-4" params={{ uid }} to="/players/$uid">
          {name || uid}
        </Link>
      ) : (
        <span className="font-bold">{t('common.dash')}</span>
      )}
      <p className="truncate text-xs text-muted-fg">
        {guildName ?? t('common.noGuild')}
        {allianceName ? ` · ${allianceName}` : ''}
      </p>
    </div>
  )
}

export function KillFeed({ events, empty }: { events: GameEventView[]; empty?: ReactNode }) {
  if (events.length === 0) {
    return (
      empty ?? (
        <EmptyState title={t('kills.emptyTitle')} description={t('kills.emptyDescription')} />
      )
    )
  }

  return (
    <ul className="space-y-3">
      {events.map((event) => (
        <li key={event.eventId}>
          <Card className="flex flex-wrap items-center gap-4 transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-brutal-lg">
            <span className="w-32 shrink-0 text-xs tabular-nums text-muted-fg sm:w-36">
              {formatDateTime(event.occurredAt)}
            </span>
            <PlayerCell
              allianceName={event.killer?.allianceName}
              guildName={event.killer?.guildName}
              name={event.killer?.name}
              uid={event.killer?.uid}
            />
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-md border-2 border-ink bg-accent text-on-accent shadow-brutal-xs"
            >
              <Icon name="arrow-right" size={16} />
            </span>
            <PlayerCell
              allianceName={event.victim?.allianceName}
              guildName={event.victim?.guildName}
              name={event.victim?.name}
              uid={event.victim?.uid}
            />
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <span className="text-sm font-black tabular-nums sm:text-base">
                {t('common.fameValue', { value: formatNumber(event.totalVictimKillFame) })}
              </span>
              {event.location ? <Badge tone="alliance">{areaLabel(event.location)}</Badge> : null}
              <Badge tone="neutral">{t('common.people', { count: event.participants.length })}</Badge>
              <Link
                className="text-xs font-bold underline underline-offset-4"
                params={{ eventId: event.eventId }}
                search={{ at: event.occurredAt ?? '' }}
                to="/kills/$eventId"
              >
                {t('common.detail')}
              </Link>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
