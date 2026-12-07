import { Link, createFileRoute } from '@tanstack/react-router'

import { listItemFamilies } from '../../server/aobot/catalog.functions'
import { itemDetailSearch, numberParam, stringParam } from '../../shared/search'
import { t } from '../../shared/i18n'
import { Badge } from '../../shared/ui/Badge'
import { Button } from '../../shared/ui/Button'
import { Card } from '../../shared/ui/Card'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorState } from '../../shared/ui/ErrorState'
import { Field } from '../../shared/ui/Field'
import { Input, Select } from '../../shared/ui/Input'
import { ItemIcon } from '../../shared/ui/ItemIcon'
import { LoadingState } from '../../shared/ui/LoadingState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { CatalogPager } from '../../features/market'

type MarketSearch = {
  q: string
  tier: number
  page: number
}

export const Route = createFileRoute('/market/')({
  validateSearch: (search: Record<string, unknown>): MarketSearch => ({
    q: stringParam(search.q),
    tier: numberParam(search.tier, 0),
    page: numberParam(search.page, 1),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) =>
    listItemFamilies({
      data: {
        q: deps.q || undefined,
        tier: deps.tier || undefined,
        page: deps.page,
      },
    }),
  head: () => ({
    meta: [
      { title: t('market.metaTitle') },
      { name: 'description', content: t('market.metaDescription') },
    ],
  }),
  component: MarketPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function MarketPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('market.eyebrow')}
        title={t('market.title')}
        description={t('market.description')}
      />

      <form action="/market" method="get">
        <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field htmlFor="q" label={t('market.searchLabel')}>
            <Input
              defaultValue={search.q}
              id="q"
              name="q"
              placeholder={t('market.searchPlaceholder')}
            />
          </Field>
          <Field htmlFor="tier" label={t('market.tier')}>
            <Select defaultValue={String(search.tier)} id="tier" name="tier">
              <option value="0">{t('market.tierAll')}</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((tier) => (
                <option key={tier} value={tier}>
                  T{tier}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex items-end gap-2">
            <Button type="submit">{t('common.query')}</Button>
            <a className="text-sm font-bold underline underline-offset-4" href="/market">
              {t('common.reset')}
            </a>
          </div>
        </Card>
      </form>

      <p className="text-sm text-muted-fg">{t('market.resultCount', { total: data.total })}</p>

      {data.items.length === 0 ? (
        <EmptyState
          title={t('market.emptyCatalogTitle')}
          description={t('market.emptyCatalogDescription')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {data.items.map((family) => (
            <Link
              key={family.id}
              className="group block h-full"
              params={{ itemId: family.id }}
              search={{ ...itemDetailSearch, enchant: 0 }}
              to="/market/items/$itemId"
            >
              <Card className="flex h-full flex-col gap-3 transition-[translate,box-shadow] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-brutal-lg">
                <div className="flex items-start gap-3">
                  <ItemIcon itemId={family.id} quality={1} size={56} />
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-display text-base font-black leading-tight">
                      {family.name ?? family.id}
                    </p>
                    <p className="truncate font-mono text-[10px] text-muted-fg">{family.id}</p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-1">
                  {family.tier ? <Badge tone="highlight">T{family.tier}</Badge> : null}
                  {family.enchants
                    .filter((level) => level > 0)
                    .map((level) => (
                      <Badge key={level} tone="info">
                        {t('market.enchantBadge', { level })}
                      </Badge>
                    ))}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <CatalogPager
        allPages={data.allPages}
        basePath="/market"
        page={data.page}
        search={{ q: search.q, tier: search.tier }}
      />
    </div>
  )
}
