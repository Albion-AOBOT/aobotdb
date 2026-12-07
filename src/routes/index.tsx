import { Link, createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

import { BattleTable } from '../features/battles'
import { KillFeed } from '../features/kills'
import { getGold } from '../server/aobot/market.functions'
import { listBattles, listEvents } from '../server/aobot/gameinfo.functions'
import { t } from '../shared/i18n'
import { useLiveKills } from '../shared/live'
import { battleSearch, killSearch } from '../shared/search'
import { settle } from '../shared/settle'
import { Badge } from '../shared/ui/Badge'
import { buttonStyles, Button } from '../shared/ui/Button'
import { FavoritesStrip } from '../shared/ui/FavoritesStrip'
import { Icon } from '../shared/ui/Icon'
import { Input } from '../shared/ui/Input'
import { PageHeader } from '../shared/ui/PageHeader'
import { SectionHeader } from '../shared/ui/SectionHeader'
import { StatCard } from '../shared/ui/StatCard'
import { formatNumber } from '../shared/ui/format'
import { ErrorState } from '../shared/ui/ErrorState'
import { LoadingState } from '../shared/ui/LoadingState'

export const Route = createFileRoute('/')({
  loader: async () => {
    const [battles, events, gold] = await Promise.all([
      listBattles({ data: { limit: 10 } }).then((page) => page.items),
      listEvents({ data: { limit: 10 } }).then((page) => page.items),
      settle(getGold({ data: { count: 30 } })),
    ])
    return { battles, events, gold }
  },
  head: () => ({
    meta: [
      { title: t('home.titleMeta') },
      { name: 'description', content: t('home.descriptionMeta') },
    ],
  }),
  component: Home,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function Home() {
  const loaderData = Route.useLoaderData()
  useLiveKills()
  const eventsQuery = useQuery({
    queryKey: ['home-events'],
    queryFn: () => listEvents({ data: { limit: 10 } }).then((page) => page.items),
    initialData: loaderData.events,
    refetchInterval: 60_000,
  })

  const goldPrice = loaderData.gold.ok ? (loaderData.gold.value[0]?.price ?? '—') : '—'

  return (
    <div className="space-y-12">
      <section className="overflow-hidden rounded-xl border-2 border-ink bg-surface p-5 shadow-brutal-lg sm:p-6">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="space-y-6">
            <PageHeader
              size="hero"
              eyebrow={t('home.eyebrow')}
              title={
                <>
                  {t('home.titleLead')}
                  <span className="text-accent-strong">{t('home.titleAccent')}</span>
                </>
              }
              description={t('home.description')}
            />
            <form action="/search" className="flex flex-wrap gap-2" method="get">
              <Input
                aria-label={t('common.searchLabel')}
                className="min-w-0 flex-1"
                name="q"
                placeholder={t('home.searchPlaceholder')}
              />
              <Button type="submit">{t('common.search')}</Button>
            </form>
            <div className="flex flex-wrap gap-2">
              <Link className={buttonStyles('primary')} search={battleSearch} to="/battles">
                {t('nav.battles')}
                <Icon name="arrow-right" size={16} />
              </Link>
              <Link className={buttonStyles('secondary')} search={killSearch} to="/kills">
                {t('nav.kills')}
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="rounded-xl border-2 border-ink bg-info p-4 shadow-brutal-lg sm:p-5 lg:rotate-1">
              <p className="pr-8 text-[11px] font-black uppercase tracking-[0.22em] text-on-accent">
                {t('home.snapshot')}
              </p>
              <div className="mt-3 grid gap-2">
                <StatCard
                  label={t('home.statBattles')}
                  surface="highlight"
                  value={formatNumber(loaderData.battles.length)}
                />
                <StatCard
                  label={t('home.statKills')}
                  value={formatNumber(eventsQuery.data.length)}
                />
                <StatCard
                  label={t('home.statGold')}
                  surface="accent"
                  value={formatNumber(goldPrice)}
                />
              </div>
              <p className="mt-4 text-[10px] font-black uppercase tracking-[0.22em] text-on-accent">
                {t('home.snapshotFooter')}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg border-2 border-ink bg-highlight text-on-accent shadow-brutal-xs rotate-12"
            >
              <Icon name="star" size={16} />
            </span>
          </div>
        </div>
        {!loaderData.gold.ok ? (
          <p className="mt-4 text-xs font-bold text-danger">
            {t('home.goldError', { message: loaderData.gold.error })}
          </p>
        ) : null}
      </section>

      <FavoritesStrip />

      <section className="space-y-4">
        <SectionHeader
          eyebrow={t('home.battlesEyebrow')}
          title={t('home.recentBattles')}
          description={t('home.recentBattlesDesc')}
          action={
            <Link
              className="inline-flex items-center gap-1 text-sm font-bold underline decoration-2 underline-offset-4 hover:text-accent-strong"
              search={battleSearch}
              to="/battles"
            >
              {t('home.viewAll')}
              <Icon name="arrow-right" size={16} />
            </Link>
          }
        />
        <BattleTable battles={loaderData.battles} />
      </section>

      <section className="space-y-4">
        <SectionHeader
          eyebrow={t('home.killsEyebrow')}
          title={t('home.killFeed')}
          description={t('home.killFeedDesc')}
          action={
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone="success">{t('home.liveBadge')}</Badge>
              <Button
                disabled={eventsQuery.isFetching}
                onClick={() => eventsQuery.refetch()}
                size="sm"
                variant="secondary"
              >
                {eventsQuery.isFetching ? t('common.refreshing') : t('common.refresh')}
              </Button>
            </span>
          }
        />
        {eventsQuery.isError ? (
          <ErrorState error={eventsQuery.error} retry={() => eventsQuery.refetch()} />
        ) : (
          <KillFeed events={eventsQuery.data} />
        )}
      </section>
    </div>
  )
}
