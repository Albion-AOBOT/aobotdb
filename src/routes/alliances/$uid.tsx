import { createFileRoute } from '@tanstack/react-router'

import { AllianceGuildsTable } from '../../features/alliances'
import { BattleTable } from '../../features/battles'
import { getAlliance, listBattles } from '../../server/aobot/gameinfo.functions'
import { t } from '../../shared/i18n'
import { settle } from '../../shared/settle'
import { Badge } from '../../shared/ui/Badge'
import { CopyButton } from '../../shared/ui/CopyButton'
import { ErrorState } from '../../shared/ui/ErrorState'
import { FavoriteButton } from '../../shared/ui/FavoriteButton'
import { LoadingState } from '../../shared/ui/LoadingState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { SectionHeader } from '../../shared/ui/SectionHeader'
import { StatCard } from '../../shared/ui/StatCard'
import { formatNumber } from '../../shared/ui/format'

export const Route = createFileRoute('/alliances/$uid')({
  loader: async ({ params }) => {
    const uid = params.uid
    const alliance = await getAlliance({ data: { uid } })
    const battles = await settle(
      listBattles({ data: { allianceId: uid, limit: 20 } }).then((page) => page.items),
    )
    return { alliance, battles }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: t('alliance.metaTitle', {
          name:
            loaderData?.alliance.name ??
            (loaderData ? t('alliance.title', { uid: loaderData.alliance.uid }) : t('column.alliance')),
        }),
      },
      { name: 'description', content: t('alliance.metaDescription') },
    ],
  }),
  component: AlliancePage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function AlliancePage() {
  const { alliance, battles } = Route.useLoaderData()
  const displayName = alliance.name ?? t('alliance.title', { uid: alliance.uid })
  const href = `/alliances/${alliance.uid}`

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('alliance.eyebrow')}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {displayName}
            {alliance.tag ? <Badge tone="alliance">{alliance.tag}</Badge> : null}
          </span>
        }
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{alliance.uid}</span>
            {alliance.name ? null : <span>{t('alliance.nameRefreshing')}</span>}
          </span>
        }
        actions={
          <>
            <FavoriteButton href={href} id={alliance.uid} kind="alliance" name={displayName} />
            <CopyButton value={href} />
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label={t('column.members')}
          surface="alliance"
          value={formatNumber(alliance.numPlayers)}
        />
        <StatCard label={t('stat.guilds')} value={formatNumber(alliance.guilds.length)} />
      </div>

      <section className="space-y-3">
        <SectionHeader title={t('alliance.guildsTitle')} />
        <AllianceGuildsTable guilds={alliance.guilds} />
      </section>

      <section className="space-y-3">
        <SectionHeader
          title={t('alliance.recentBattles')}
          description={t('alliance.battlesDescription')}
        />
        {battles.ok ? <BattleTable battles={battles.value} /> : <ErrorState error={battles.error} />}
      </section>
    </div>
  )
}
