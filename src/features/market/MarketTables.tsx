import { t } from '../../shared/i18n'
import { Badge } from '../../shared/ui/Badge'
import { DataTable } from '../../shared/ui/DataTable'
import type { TableColumn } from '../../shared/ui/DataTable'
import { EmptyState } from '../../shared/ui/EmptyState'
import { formatDateTime, formatNumber } from '../../shared/ui/format'
import { ItemIcon } from '../../shared/ui/ItemIcon'
import type { MarketOrderView, MarketSellAverageView } from '../../shared/view-types'

function ItemCell({
  itemId,
  itemName,
  quality,
}: {
  itemId: string
  itemName?: string
  quality: number
}) {
  return (
    <span className="flex items-center gap-2">
      <ItemIcon itemId={itemId} quality={quality} size={28} />
      <span className="min-w-0">
        <span className="block truncate text-xs font-bold">{itemName ?? itemId}</span>
        {itemName ? (
          <span className="block font-mono text-[10px] text-muted-fg">{itemId}</span>
        ) : null}
      </span>
    </span>
  )
}

function qualityEnchant(quality: number, enchant: number): string {
  return `Q${quality} · E${enchant}`
}

function sideLabel(side: MarketOrderView['side']): string {
  if (side === 'SELL') {
    return t('side.sell')
  }
  if (side === 'BUY') {
    return t('side.buy')
  }
  return t('side.unspecified')
}

const orderColumns: TableColumn<MarketOrderView>[] = [
  {
    id: 'item',
    header: t('column.item'),
    accessorFn: (order) => order.itemName ?? order.itemId,
    cell: ({ row }) => (
      <ItemCell
        itemId={row.original.itemId}
        itemName={row.original.itemName}
        quality={row.original.quality}
      />
    ),
  },
  {
    id: 'city',
    header: t('column.city'),
    accessorFn: (order) => order.cityName ?? order.city ?? '',
    cell: ({ row }) => <span>{row.original.cityName ?? row.original.city ?? t('common.dash')}</span>,
  },
  {
    id: 'quality',
    header: t('column.qualityEnchant'),
    enableSorting: false,
    accessorFn: (order) => qualityEnchant(order.quality, order.enchant),
    cell: ({ row }) => (
      <span className="tabular-nums">
        {qualityEnchant(row.original.quality, row.original.enchant)}
      </span>
    ),
  },
  {
    id: 'side',
    header: t('column.side'),
    accessorKey: 'side',
    cell: ({ row }) => (
      <Badge
        tone={row.original.side === 'SELL' ? 'accent' : row.original.side === 'BUY' ? 'info' : 'neutral'}
      >
        {sideLabel(row.original.side)}
      </Badge>
    ),
  },
  {
    id: 'price',
    numeric: true,
    header: t('column.price'),
    accessorFn: (order) => Number(order.price),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.price)}</span>
    ),
  },
  {
    id: 'amount',
    numeric: true,
    header: t('column.amount'),
    accessorFn: (order) => Number(order.amount),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.amount)}</span>
    ),
  },
  {
    id: 'observedAt',
    header: t('column.observedAt'),
    accessorFn: (order) => order.observedAt ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.observedAt)}</span>
    ),
  },
]

const averageColumns: TableColumn<MarketSellAverageView>[] = [
  {
    id: 'item',
    header: t('column.item'),
    accessorFn: (average) => average.itemName ?? average.itemId,
    cell: ({ row }) => (
      <ItemCell
        itemId={row.original.itemId}
        itemName={row.original.itemName}
        quality={row.original.quality}
      />
    ),
  },
  {
    id: 'city',
    header: t('column.city'),
    accessorFn: (average) => average.cityName ?? average.city ?? '',
    cell: ({ row }) => (
      <span>{row.original.cityName ?? row.original.city ?? t('common.dash')}</span>
    ),
  },
  {
    id: 'quality',
    header: t('column.qualityEnchant'),
    enableSorting: false,
    accessorFn: (average) => qualityEnchant(average.quality, average.enchant),
    cell: ({ row }) => (
      <span className="tabular-nums">
        {qualityEnchant(row.original.quality, row.original.enchant)}
      </span>
    ),
  },
  {
    id: 'avgPrice',
    numeric: true,
    header: t('column.avgPrice'),
    accessorFn: (average) => Number(average.avgPrice ?? 0),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">{formatNumber(row.original.avgPrice)}</span>
    ),
  },
  {
    id: 'sampleCount',
    numeric: true,
    header: t('column.samples'),
    accessorFn: (average) => Number(average.sampleCount),
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {formatNumber(row.original.sampleCount)}
      </span>
    ),
  },
  {
    id: 'updatedAt',
    header: t('column.updatedAt'),
    accessorFn: (average) => average.updatedAt ?? '',
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDateTime(row.original.updatedAt)}</span>
    ),
  },
]

export function MarketOrdersTable({ orders }: { orders: MarketOrderView[] }) {
  return (
    <DataTable
      caption={t('column.captionOrders')}
      columns={orderColumns}
      data={orders}
      empty={
        <EmptyState
          title={t('market.emptyOrdersTitle')}
          description={t('market.emptyOrdersDescription')}
        />
      }
      initialSorting={[{ id: 'price', desc: false }]}
    />
  )
}

export function MarketAveragesTable({ averages }: { averages: MarketSellAverageView[] }) {
  return (
    <DataTable
      caption={t('column.captionAverages')}
      columns={averageColumns}
      data={averages}
      empty={
        <EmptyState
          title={t('market.emptyAveragesTitle')}
          description={t('market.emptyAveragesDescription')}
        />
      }
      initialSorting={[{ id: 'sampleCount', desc: true }]}
    />
  )
}
