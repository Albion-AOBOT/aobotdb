import { createFileRoute } from '@tanstack/react-router'

import { getItemFamily } from '../../../server/aobot/catalog.functions'
import { listMarketOrders, listMarketSellAverages } from '../../../server/aobot/market.functions'
import { AVERAGE_CITY_TOKENS, ORDER_CITY_TOKENS, cityLabel } from '../../../shared/market'
import { numberParam, stringParam } from '../../../shared/search'
import { t } from '../../../shared/i18n'
import { Badge } from '../../../shared/ui/Badge'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { ErrorState } from '../../../shared/ui/ErrorState'
import { Field } from '../../../shared/ui/Field'
import { Select } from '../../../shared/ui/Input'
import { ItemIcon } from '../../../shared/ui/ItemIcon'
import { LoadingState } from '../../../shared/ui/LoadingState'
import { PageHeader } from '../../../shared/ui/PageHeader'
import { SectionHeader } from '../../../shared/ui/SectionHeader'
import { MarketAveragesTable, MarketOrdersTable } from '../../../features/market'
import { settle } from '../../../shared/settle'

type ItemSearch = {
  enchant: number
  quality: number
  city: string
  side: string
  range: string
}

export const Route = createFileRoute('/market/items/$itemId')({
  validateSearch: (search: Record<string, unknown>): ItemSearch => ({
    enchant: numberParam(search.enchant, 0),
    quality: numberParam(search.quality, 0),
    city: stringParam(search.city),
    side: stringParam(search.side) || 'UNSPECIFIED',
    range: stringParam(search.range) || 'UNSPECIFIED',
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    const family = await getItemFamily({ data: { id: params.itemId } })
    if (!family) {
      throw new Error(t('market.itemNotFound'))
    }

    const enchant = family.enchants.includes(deps.enchant)
      ? deps.enchant
      : family.enchants.includes(0)
        ? 0
        : (family.enchants[0] ?? 0)
    const itemId = enchant > 0 ? `${family.id}@${enchant}` : family.id
    const qualities = deps.quality === 0 ? [] : [deps.quality]
    const locations = deps.city ? [deps.city] : []
    const averageCity =
      deps.city === '' || (AVERAGE_CITY_TOKENS as readonly string[]).includes(deps.city)

    const [orders, averages] = await Promise.all([
      settle(
        listMarketOrders({
          data: {
            items: [itemId],
            locations,
            qualities,
            side: deps.side,
            range: deps.range,
            limit: 50,
          },
        }),
      ),
      averageCity
        ? settle(listMarketSellAverages({ data: { items: [itemId], locations, qualities } }))
        : Promise.resolve(null),
    ])

    return { family, enchant, itemId, orders, averages }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.family.name ?? t('market.title')} · ${t('common.app')}`,
      },
      { name: 'description', content: t('market.metaDescription') },
    ],
  }),
  component: ItemPage,
  pendingComponent: LoadingState,
  errorComponent: ({ error }) => <ErrorState error={error} />,
})

function ItemPage() {
  const { family, enchant, orders, averages } = Route.useLoaderData()
  const search = Route.useSearch()
  const presentQualities = orders.ok
    ? [...new Set(orders.value.map((order) => order.quality))].sort((left, right) => left - right)
    : []

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t('market.detailEyebrow')}
        title={family.name ?? family.id}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{family.id}</span>
            {family.tier ? <Badge tone="highlight">T{family.tier}</Badge> : null}
            {family.enchants
              .filter((level) => level > 0)
              .map((level) => (
                <Badge key={level} tone="info">
                  {t('market.enchantBadge', { level })}
                </Badge>
              ))}
          </span>
        }
        actions={<ItemIcon itemId={family.id} quality={1} size={64} />}
      />

      <form action={`/market/items/${family.id}`} method="get">
        <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field htmlFor="enchant" label={t('market.enchant')}>
            <Select defaultValue={String(enchant)} id="enchant" name="enchant">
              {family.enchants.map((level) => (
                <option key={level} value={level}>
                  {level === 0 ? t('market.enchantNone') : t('market.enchantBadge', { level })}
                </option>
              ))}
            </Select>
          </Field>
          <Field htmlFor="quality" label={t('market.quality')}>
            <Select defaultValue={String(search.quality)} id="quality" name="quality">
              <option value="0">{t('market.qualityAll')}</option>
              {[1, 2, 3, 4, 5].map((quality) => (
                <option key={quality} value={quality}>
                  Q{quality}
                </option>
              ))}
            </Select>
          </Field>
          <Field htmlFor="city" label={t('market.city')}>
            <Select defaultValue={search.city} id="city" name="city">
              <option value="">{t('market.cityAll')}</option>
              {ORDER_CITY_TOKENS.map((token) => (
                <option key={token} value={token}>
                  {token === 'other' ? t('market.cityOther') : cityLabel(token)}
                </option>
              ))}
            </Select>
          </Field>
          <Field htmlFor="side" label={t('market.side')}>
            <Select defaultValue={search.side} id="side" name="side">
              <option value="UNSPECIFIED">{t('market.sideAll')}</option>
              <option value="SELL">{t('side.sell')}</option>
              <option value="BUY">{t('side.buy')}</option>
            </Select>
          </Field>
          <Field htmlFor="range" label={t('market.range')}>
            <Select defaultValue={search.range} id="range" name="range">
              <option value="UNSPECIFIED">{t('market.rangeDefault')}</option>
              <option value="ONE_MONTH">{t('market.rangeOneMonth')}</option>
              <option value="SIX_MONTHS">{t('market.rangeSixMonths')}</option>
            </Select>
          </Field>
          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
            <Button type="submit">{t('common.query')}</Button>
            <a
              className="text-sm font-bold underline underline-offset-4"
              href={`/market/items/${family.id}`}
            >
              {t('common.reset')}
            </a>
          </div>
        </Card>
      </form>

      <section className="space-y-3">
        <SectionHeader
          title={t('market.ordersTitle')}
          description={t('market.ordersDescription', { limit: 50 })}
          action={
            presentQualities.length > 0 ? (
              <span className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-bold">{t('market.qualitiesPresent')}</span>
                {presentQualities.map((quality) => (
                  <Badge key={quality} tone="info">
                    Q{quality}
                  </Badge>
                ))}
              </span>
            ) : undefined
          }
        />
        {orders.ok ? (
          <MarketOrdersTable orders={orders.value} />
        ) : (
          <ErrorState error={orders.error} />
        )}
      </section>

      <section className="space-y-3">
        <SectionHeader
          title={t('market.averagesTitle')}
          description={t('market.averagesDescription')}
        />
        {averages === null ? (
          <Card>
            <p className="text-sm text-muted-fg">{t('market.averagesCityOnly')}</p>
          </Card>
        ) : averages.ok ? (
          <MarketAveragesTable averages={averages.value} />
        ) : (
          <ErrorState error={averages.error} />
        )}
      </section>
    </div>
  )
}
