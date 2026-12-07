import { Link, createFileRoute } from '@tanstack/react-router'

import { BattleTable } from '../../features/battles'
import { GuildMembersTable } from '../../features/guilds'
import { getGuild, listBattles, listGuildMembers } from '../../server/aobot/gameinfo.functions'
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
import { formatDateTime, formatNumber } from '../../shared/ui/format'

export const Route = createFileRoute('/guilds/$uid')({
  loader: async ({ params }) => {
    const uid = params.uid
    const guild = await getGuild({ data: { uid } })
    const [members, battles] = await Promise.all([
      settle(listGuildMembers({ data: { uid } })),
      settle(listBattles({ data: { guildId: uid, limit: 20 } }).then((page) => page.items)),
    ])
    return { guild, members, battles }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: t('guild.metaTitle', {
          name: loaderData?.guild.name ?? loaderData?.guild.uid ?? t('column.guild'),
        }),
      },
      { name: 'description', content: t('guild.metaDescription') },
    ],
  }),
  component: GuildPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function GuildPage() {
  const { guild, members, battles } = Route.useLoaderData()
  const href = `/guilds/${guild.uid}`

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('guild.eyebrow')}
        title={guild.name || t('guild.title', { uid: guild.uid })}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{guild.uid}</span>
            {guild.allianceUid ? (
              <Link
                className="font-bold underline underline-offset-4"
                params={{ uid: guild.allianceUid }}
                to="/alliances/$uid"
              >
                {guild.allianceName ?? guild.allianceUid}
              </Link>
            ) : (
              <span>{t('common.noAlliance')}</span>
            )}
            {guild.allianceTag ? <Badge tone="alliance">{guild.allianceTag}</Badge> : null}
            {guild.founderName ? (
              <span>{t('guild.founder', { name: guild.founderName })}</span>
            ) : null}
            <span>{t('guild.founded', { time: formatDateTime(guild.founded) })}</span>
          </span>
        }
        actions={
          <>
            <FavoriteButton href={href} id={guild.uid} kind="guild" name={guild.name} />
            <CopyButton value={href} />
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label={t('column.killFame')}
          surface="highlight"
          value={formatNumber(guild.killFame)}
        />
        <StatCard label={t('column.deathFame')} value={formatNumber(guild.deathFame)} />
        <StatCard
          label={t('column.members')}
          surface="info"
          value={formatNumber(guild.memberCount)}
        />
      </div>

      <section className="space-y-3">
        <SectionHeader
          title={t('guild.membersTitle')}
          description={t('guild.membersDescription')}
        />
        <GuildMembersTable result={members} />
      </section>

      <section className="space-y-3">
        <SectionHeader
          title={t('guild.recentBattles')}
          description={t('guild.battlesDescription')}
        />
        {battles.ok ? <BattleTable battles={battles.value} /> : <ErrorState error={battles.error} />}
      </section>
    </div>
  )
}
