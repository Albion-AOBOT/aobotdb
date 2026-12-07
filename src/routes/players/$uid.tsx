import { createFileRoute } from '@tanstack/react-router'

import { BattleTable } from '../../features/battles'
import { DeathEventsTable, MembershipHistory, PlayerHeader } from '../../features/players'
import {
  getPlayer,
  getPlayerMembership,
  listBattles,
  listPlayerDeaths,
  listPlayerKills,
} from '../../server/aobot/gameinfo.functions'
import { t } from '../../shared/i18n'
import { settle } from '../../shared/settle'
import { ErrorState } from '../../shared/ui/ErrorState'
import { StatCard } from '../../shared/ui/StatCard'
import { formatKd, formatNumber } from '../../shared/ui/format'
import { LoadingState } from '../../shared/ui/LoadingState'
import { SectionHeader } from '../../shared/ui/SectionHeader'

export const Route = createFileRoute('/players/$uid')({
  loader: async ({ params }) => {
    const uid = params.uid
    const player = await getPlayer({ data: { uid } })
    const [kills, deaths, membership, battles] = await Promise.all([
      settle(listPlayerKills({ data: { uid, limit: 10 } })),
      settle(listPlayerDeaths({ data: { uid, limit: 10 } })),
      settle(getPlayerMembership({ data: { uid } })),
      settle(listBattles({ data: { playerId: uid, limit: 20 } }).then((page) => page.items)),
    ])
    return { player, kills, deaths, membership, battles }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: t('player.metaTitle', { name: loaderData?.player.name ?? t('column.player') }) },
      { name: 'description', content: t('player.metaDescription') },
    ],
  }),
  component: PlayerPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function PlayerPage() {
  const { player, kills, deaths, membership, battles } = Route.useLoaderData()

  return (
    <div className="space-y-8">
      <PlayerHeader player={player} />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label={t('column.killFame')}
          surface="highlight"
          value={formatNumber(player.killFame)}
        />
        <StatCard label={t('column.deathFame')} value={formatNumber(player.deathFame)} />
        <StatCard
          label={t('column.kd')}
          surface="info"
          value={formatKd(player.killFame, player.deathFame)}
        />
      </div>

      <section className="space-y-3">
        <SectionHeader
          title={t('player.recentKills')}
          description={t('player.killsDescription')}
        />
        <DeathEventsTable mode="kill" result={kills} />
      </section>

      <section className="space-y-3">
        <SectionHeader
          title={t('player.recentDeaths')}
          description={t('player.deathsDescription')}
        />
        <DeathEventsTable mode="death" result={deaths} />
      </section>

      <MembershipHistory result={membership} />

      <section className="space-y-3">
        <SectionHeader
          title={t('player.recentBattles')}
          description={t('player.battlesDescription')}
        />
        {battles.ok ? (
          <BattleTable battles={battles.value} />
        ) : (
          <ErrorState error={battles.error} />
        )}
      </section>
    </div>
  )
}
