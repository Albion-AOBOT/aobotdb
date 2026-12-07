import { createFileRoute } from '@tanstack/react-router'

import { SearchResults } from '../features/search'
import { searchEntities } from '../server/aobot/gameinfo.functions'
import { t } from '../shared/i18n'
import { stringParam } from '../shared/search'
import { Button } from '../shared/ui/Button'
import { Card } from '../shared/ui/Card'
import { EmptyState } from '../shared/ui/EmptyState'
import { ErrorState } from '../shared/ui/ErrorState'
import { Input } from '../shared/ui/Input'
import { LoadingState } from '../shared/ui/LoadingState'
import { PageHeader } from '../shared/ui/PageHeader'

type SearchParams = { q: string }

export const Route = createFileRoute('/search')({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    q: stringParam(search.q),
  }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: async ({ deps }) => {
    const q = deps.q.trim()
    return q.length >= 2 ? searchEntities({ data: { q } }) : null
  },
  head: () => ({
    meta: [
      { title: t('search.metaTitle') },
      { name: 'description', content: t('search.metaDescription') },
    ],
  }),
  component: SearchPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function SearchPage() {
  const result = Route.useLoaderData()
  const { q } = Route.useSearch()
  const trimmed = q.trim()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('search.eyebrow')}
        title={t('search.title')}
        description={t('search.description')}
      />

      <form action="/search" method="get">
        <Card className="flex flex-wrap gap-2">
          <Input
            aria-label={t('common.searchLabel')}
            className="min-w-0 flex-1"
            defaultValue={q}
            name="q"
            placeholder={t('search.placeholder')}
          />
          <Button type="submit">{t('common.search')}</Button>
        </Card>
      </form>

      {trimmed.length < 2 ? (
        <EmptyState
          title={t('search.tooShortTitle')}
          description={t('search.tooShortDescription')}
        />
      ) : result ? (
        <SearchResults result={result} />
      ) : null}
    </div>
  )
}
