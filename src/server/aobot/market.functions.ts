import { createServerFn } from '@tanstack/react-start'

import { LOCALE, t } from '../../shared/i18n'
import { AVERAGE_CITY_TOKENS, ORDER_CITY_TOKENS } from '../../shared/market'

import { MarketRange, MarketSide } from '../../gen/aobot/api/v1/market_pb'
import { callOptions, market } from './client.server'
import { throwPublicError } from './errors.server'
import {
  toGoldPointView,
  toMarketOrderView,
  toMarketSellAverageView,
} from './market.views.server'

type SideInput = 'UNSPECIFIED' | 'SELL' | 'BUY'
type RangeInput = 'UNSPECIFIED' | 'ONE_MONTH' | 'SIX_MONTHS'

function normalizeItems(items: string[]): string[] {
  const normalized = items.map((item) => item.trim()).filter(Boolean)
  if (normalized.length === 0) {
    throw new Error(t('error.itemsRequired'))
  }
  for (const item of normalized) {
    if (!/^[A-Za-z0-9_@.-]{1,128}$/.test(item)) {
      throw new Error(t('error.itemIdInvalid'))
    }
  }
  return normalized
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function normalizeLocations(
  locations: string[] | undefined,
  allowed: readonly string[],
): string[] {
  return (locations ?? []).map((location) => {
    const wanted = normalizeToken(location)
    const token = allowed.find((candidate) => normalizeToken(candidate) === wanted)
    if (!token) {
      throw new Error(t('error.cityInvalid'))
    }
    return token
  })
}

function normalizeQualities(qualities: number[] | undefined): number[] {
  return (qualities ?? []).map((quality) => {
    if (!Number.isInteger(quality) || quality < 1 || quality > 5) {
      throw new Error(t('error.qualityRange'))
    }
    return quality
  })
}

function limit(value: number | undefined, fallback: number): number {
  const normalized = value ?? fallback
  if (!Number.isInteger(normalized) || normalized < 1 || normalized > 1000) {
    throw new Error(t('error.marketLimitRange'))
  }
  return normalized
}

function count(value: number | undefined): number {
  const normalized = value ?? 30
  if (!Number.isInteger(normalized) || normalized < 1 || normalized > 65535) {
    throw new Error(t('error.countRange'))
  }
  return normalized
}

function date(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  if (!normalized) {
    return undefined
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    throw new Error(t('error.dateFormat'))
  }
  return normalized
}

function side(value: string | undefined): MarketSide {
  const normalized = (value ?? 'UNSPECIFIED').toUpperCase() as SideInput
  switch (normalized) {
    case 'UNSPECIFIED':
      return MarketSide.UNSPECIFIED
    case 'SELL':
      return MarketSide.SELL
    case 'BUY':
      return MarketSide.BUY
    default:
      throw new Error(t('error.sideInvalid'))
  }
}

function range(value: string | undefined): MarketRange {
  const normalized = (value ?? 'UNSPECIFIED').toUpperCase() as RangeInput
  switch (normalized) {
    case 'UNSPECIFIED':
      return MarketRange.UNSPECIFIED
    case 'ONE_MONTH':
      return MarketRange.ONE_MONTH
    case 'SIX_MONTHS':
      return MarketRange.SIX_MONTHS
    default:
      throw new Error(t('error.rangeInvalid'))
  }
}

export const getGold = createServerFn({ method: 'GET' })
  .validator((data: { count?: number; date?: string; endDate?: string }) => {
    const start = date(data.date)
    const end = date(data.endDate)
    if (end && !start) {
      throw new Error(t('error.endDateNeedsDate'))
    }
    return { count: count(data.count), date: start, endDate: end }
  })
  .handler(async ({ data }) => {
    try {
      const response = await market().getGold(
        data.date
          ? { date: data.date, ...(data.endDate ? { endDate: data.endDate } : {}) }
          : { count: data.count },
        callOptions(),
      )
      return response.points.map(toGoldPointView)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listMarketOrders = createServerFn({ method: 'GET' })
  .validator(
    (data: {
      items: string[]
      locations?: string[]
      qualities?: number[]
      side?: string
      range?: string
      limit?: number
    }) => ({
      items: normalizeItems(data.items),
      locations: normalizeLocations(data.locations, ORDER_CITY_TOKENS),
      qualities: normalizeQualities(data.qualities),
      side: side(data.side),
      range: range(data.range),
      limit: limit(data.limit, 20),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const response = await market().listMarketOrders(
        {
          items: data.items,
          locations: data.locations,
          qualities: data.qualities,
          side: data.side,
          range: data.range,
          limit: data.limit,
          language: LOCALE,
        },
        callOptions(),
      )
      return response.orders.map(toMarketOrderView)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listMarketSellAverages = createServerFn({ method: 'GET' })
  .validator((data: { items: string[]; locations?: string[]; qualities?: number[] }) => ({
    items: normalizeItems(data.items),
    locations: normalizeLocations(data.locations, AVERAGE_CITY_TOKENS),
    qualities: normalizeQualities(data.qualities),
  }))
  .handler(async ({ data }) => {
    try {
      const response = await market().listMarketSellAverages(
        {
          items: data.items,
          locations: data.locations,
          qualities: data.qualities,
          language: LOCALE,
        },
        callOptions(),
      )
      return response.averages.map(toMarketSellAverageView)
    } catch (error) {
      throwPublicError(error)
    }
  })
