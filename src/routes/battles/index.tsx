import { createFileRoute } from '@tanstack/react-router'
import { useInfiniteQuery } from '@tanstack/react-query'

import { BattleTable } from '../../features/battles'
import { listBattles } from '../../server/aobot/gameinfo.functions'
import { t } from '../../shared/i18n'
import { stringParam } from '../../shared/search'
import { Button } from '../../shared/ui/Button'
import { Card } from '../../shared/ui/Card'
import { ErrorState } from '../../shared/ui/ErrorState'
import { Field } from '../../shared/ui/Field'
import { Input } from '../../shared/ui/Input'
import { LoadMore } from '../../shared/ui/LoadMore'
import { LoadingState } from '../../shared/ui/LoadingState'
import { PageHeader } from '../../shared/ui/PageHeader'

type BattlesSearch = {
  guildId: string
  allianceId: string
  playerId: string
  start: string
  end: string
}

const PAGE_SIZE = 20

export const Route = createFileRoute('/battles/')({
  validateSearch: (search: Record<string, unknown>): BattlesSearch => ({
    guildId: stringParam(search.guildId),
    allianceId: stringParam(search.allianceId),
    playerId: stringParam(search.playerId),
    start: stringParam(search.start),
    end: stringParam(search.end),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) =>
    listBattles({
      data: {
        limit: PAGE_SIZE,
        guildId: deps.guildId || undefined,
        allianceId: deps.allianceId || undefined,
        playerId: deps.playerId || undefined,
        start: deps.start || undefined,
        end: deps.end || undefined,
      },
    }),
  head: () => ({
    meta: [
      { title: t('battles.metaTitle') },
      { name: 'description', content: t('battles.metaDescription') },
    ],
  }),
  component: BattlesPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function BattlesPage() {
  const initial = Route.useLoaderData()
  const search = Route.useSearch()
  const query = useInfiniteQuery({
    queryKey: ['battles', search],
    queryFn: ({ pageParam }) =>
      listBattles({
        data: {
          limit: PAGE_SIZE,
          cursor: pageParam,
          guildId: search.guildId || undefined,
          allianceId: search.allianceId || undefined,
          playerId: search.playerId || undefined,
          start: search.start || undefined,
          end: search.end || undefined,
        },
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor,
    initialData: { pages: [initial], pageParams: [undefined as string | undefined] },
  })
  const battles = query.data.pages.flatMap((page) => page.items)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('battles.eyebrow')}
        title={t('battles.title')}
        description={t('battles.description')}
      />

      <form action="/battles" method="get">
        <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field htmlFor="guildId" label={t('battles.filterGuild')}>
            <Input defaultValue={search.guildId} id="guildId" name="guildId" placeholder="d4gUWA…" />
          </Field>
          <Field htmlFor="allianceId" label={t('battles.filterAlliance')}>
            <Input
              defaultValue={search.allianceId}
              id="allianceId"
              name="allianceId"
              placeholder="FFhIT…"
            />
          </Field>
          <Field htmlFor="playerId" label={t('battles.filterPlayer')}>
            <Input defaultValue={search.playerId} id="playerId" name="playerId" placeholder="QH0rq…" />
          </Field>
          <Field htmlFor="start" label={t('common.startDate')}>
            <Input defaultValue={search.start} id="start" name="start" type="date" />
          </Field>
          <Field hint={t('common.rangeHint')} htmlFor="end" label={t('common.endDate')}>
            <Input defaultValue={search.end} id="end" name="end" type="date" />
          </Field>
          <div className="flex items-end gap-2">
            <Button type="submit">{t('common.query')}</Button>
            <a className="text-sm font-bold underline underline-offset-4" href="/battles">
              {t('common.reset')}
            </a>
          </div>
        </Card>
      </form>

      <BattleTable battles={battles} />
      <LoadMore
        count={battles.length}
        hasMore={query.hasNextPage}
        loading={query.isFetchingNextPage}
        onLoadMore={() => query.fetchNextPage()}
      />
    </div>
  )
}
