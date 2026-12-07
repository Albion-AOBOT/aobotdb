import { createFileRoute } from '@tanstack/react-router'
import { useInfiniteQuery } from '@tanstack/react-query'

import { KillFeed } from '../../features/kills'
import { listEvents } from '../../server/aobot/gameinfo.functions'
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

type KillsSearch = {
  guildId: string
  start: string
  end: string
}

const PAGE_SIZE = 20

export const Route = createFileRoute('/kills/')({
  validateSearch: (search: Record<string, unknown>): KillsSearch => ({
    guildId: stringParam(search.guildId),
    start: stringParam(search.start),
    end: stringParam(search.end),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) =>
    listEvents({
      data: {
        limit: PAGE_SIZE,
        guildId: deps.guildId || undefined,
        start: deps.start || undefined,
        end: deps.end || undefined,
      },
    }),
  head: () => ({
    meta: [
      { title: t('kills.metaTitle') },
      { name: 'description', content: t('kills.metaDescription') },
    ],
  }),
  component: KillsPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function KillsPage() {
  const initial = Route.useLoaderData()
  const search = Route.useSearch()
  const query = useInfiniteQuery({
    queryKey: ['kills', search],
    queryFn: ({ pageParam }) =>
      listEvents({
        data: {
          limit: PAGE_SIZE,
          cursor: pageParam,
          guildId: search.guildId || undefined,
          start: search.start || undefined,
          end: search.end || undefined,
        },
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor,
    initialData: { pages: [initial], pageParams: [undefined as string | undefined] },
  })
  const events = query.data.pages.flatMap((page) => page.items)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('kills.eyebrow')}
        title={t('kills.title')}
        description={t('kills.description')}
      />

      <form action="/kills" method="get">
        <Card className="grid gap-3 sm:grid-cols-2">
          <Field htmlFor="guildId" label={t('kills.filterGuild')}>
            <Input defaultValue={search.guildId} id="guildId" name="guildId" placeholder="d4gUWA…" />
          </Field>
          <Field htmlFor="start" label={t('common.startDate')}>
            <Input defaultValue={search.start} id="start" name="start" type="date" />
          </Field>
          <Field hint={t('common.rangeHint')} htmlFor="end" label={t('common.endDate')}>
            <Input defaultValue={search.end} id="end" name="end" type="date" />
          </Field>
          <div className="flex items-end gap-2">
            <Button type="submit">{t('common.query')}</Button>
            <a className="text-sm font-bold underline underline-offset-4" href="/kills">
              {t('common.reset')}
            </a>
          </div>
        </Card>
      </form>

      <KillFeed events={events} />
      <LoadMore
        count={events.length}
        hasMore={query.hasNextPage}
        loading={query.isFetchingNextPage}
        onLoadMore={() => query.fetchNextPage()}
      />
    </div>
  )
}
