import { createFileRoute } from '@tanstack/react-router'

import { GoldCard } from '../../features/market'
import { getGold } from '../../server/aobot/market.functions'
import { numberParam, stringParam } from '../../shared/search'
import { settle } from '../../shared/settle'
import { t } from '../../shared/i18n'
import { Button } from '../../shared/ui/Button'
import { Card } from '../../shared/ui/Card'
import { ErrorState } from '../../shared/ui/ErrorState'
import { Field } from '../../shared/ui/Field'
import { Input } from '../../shared/ui/Input'
import { LoadingState } from '../../shared/ui/LoadingState'
import { PageHeader } from '../../shared/ui/PageHeader'

type GoldSearch = {
  count: number
  date: string
  endDate: string
}

export const Route = createFileRoute('/market/gold')({
  validateSearch: (search: Record<string, unknown>): GoldSearch => ({
    count: numberParam(search.count, 30),
    date: stringParam(search.date),
    endDate: stringParam(search.endDate),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) =>
    settle(
      getGold({
        data: {
          count: deps.count,
          date: deps.date || undefined,
          endDate: deps.endDate || undefined,
        },
      }),
    ),
  head: () => ({
    meta: [
      { title: t('gold.metaTitle') },
      { name: 'description', content: t('gold.metaDescription') },
    ],
  }),
  component: GoldPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function GoldPage() {
  const gold = Route.useLoaderData()
  const search = Route.useSearch()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('gold.eyebrow')}
        title={t('gold.title')}
        description={t('gold.description')}
      />

      <form action="/market/gold" method="get">
        <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field htmlFor="count" label={t('gold.count')}>
            <Input
              defaultValue={search.count}
              id="count"
              max={65535}
              min={1}
              name="count"
              type="number"
            />
          </Field>
          <Field htmlFor="date" label={t('gold.date')}>
            <Input defaultValue={search.date} id="date" name="date" type="date" />
          </Field>
          <Field hint={t('gold.endDateHint')} htmlFor="endDate" label={t('gold.endDate')}>
            <Input defaultValue={search.endDate} id="endDate" name="endDate" type="date" />
          </Field>
          <div className="flex items-end gap-2">
            <Button type="submit">{t('common.query')}</Button>
            <a className="text-sm font-bold underline underline-offset-4" href="/market/gold">
              {t('common.reset')}
            </a>
          </div>
        </Card>
      </form>

      {gold.ok ? <GoldCard points={gold.value} /> : <ErrorState error={gold.error} />}
    </div>
  )
}
