import { MarketSide } from '../../gen/aobot/api/v1/market_pb'
import type { GoldPoint, MarketOrder, MarketSellAverage } from '../../gen/aobot/api/v1/market_pb'
import type {
  GoldPointView,
  MarketOrderView,
  MarketSellAverageView,
} from '../../shared/view-types'
import { big, toIso } from './views.server'

export function toMarketOrderView(order: MarketOrder): MarketOrderView {
  const side = MarketSide[order.side] ?? 'UNSPECIFIED'
  return {
    region: order.region,
    externalOrderId: order.externalOrderId,
    itemId: order.itemId,
    city: order.city,
    cityName: order.cityName,
    quality: order.quality,
    enchant: order.enchant,
    side: side === 'SELL' || side === 'BUY' ? side : 'UNSPECIFIED',
    price: order.price.toString(),
    amount: order.amount.toString(),
    observedAt: toIso(order.observedAt),
    itemName: order.itemName,
  }
}

export function toMarketSellAverageView(average: MarketSellAverage): MarketSellAverageView {
  return {
    region: average.region,
    itemId: average.itemId,
    city: average.city,
    cityName: average.cityName,
    quality: average.quality,
    enchant: average.enchant,
    avgPrice: big(average.avgPrice),
    amountSum: average.amountSum.toString(),
    sampleCount: average.sampleCount.toString(),
    updatedAt: toIso(average.updatedAt),
    itemName: average.itemName,
  }
}

export function toGoldPointView(point: GoldPoint): GoldPointView {
  return {
    timestamp: toIso(point.timestamp),
    price: point.price.toString(),
  }
}
