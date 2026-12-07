import { Link, useRouter } from '@tanstack/react-router'

import { t } from '../../shared/i18n'
import { Badge } from '../../shared/ui/Badge'
import { Button } from '../../shared/ui/Button'
import { CopyButton } from '../../shared/ui/CopyButton'
import { FavoriteButton } from '../../shared/ui/FavoriteButton'
import { formatDateTime } from '../../shared/ui/format'
import type { PlayerView } from '../../shared/view-types'

export function PlayerHeader({ player }: { player: PlayerView }) {
  const router = useRouter()
  const initial = (player.avatar || player.name || '?').slice(0, 2).toUpperCase()
  const href = `/players/${player.uid}`

  return (
    <header className="flex flex-wrap items-start gap-4">
      <div
        aria-hidden="true"
        className="flex size-16 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-highlight text-xl font-black text-on-accent shadow-brutal -rotate-2"
      >
        {initial}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <h1 className="font-display text-3xl font-black leading-tight break-words sm:text-4xl">
          {player.name}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-fg">
          <span className="break-all font-mono text-xs">{player.uid}</span>
          {player.guildUid ? (
            <Link
              className="font-bold underline underline-offset-4"
              params={{ uid: player.guildUid }}
              to="/guilds/$uid"
            >
              {player.guildName ?? player.guildUid}
            </Link>
          ) : (
            <span>{t('common.noGuild')}</span>
          )}
          {player.allianceName ? <Badge tone="alliance">{player.allianceName}</Badge> : null}
          {player.allianceTag ? <Badge tone="neutral">[{player.allianceTag}]</Badge> : null}
        </div>
        <p className="text-xs text-muted-fg">
          {t('player.updatedAt', { time: formatDateTime(player.profileUpdatedAt) })}
        </p>
      </div>
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <FavoriteButton href={href} id={player.uid} kind="player" name={player.name} />
        <CopyButton value={href} />
        <Button onClick={() => router.invalidate()} size="sm" variant="secondary">
          {t('common.refresh')}
        </Button>
      </div>
    </header>
  )
}
