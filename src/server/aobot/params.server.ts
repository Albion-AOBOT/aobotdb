import { timestampFromDate } from '@bufbuild/protobuf/wkt'
import type { Timestamp } from '@bufbuild/protobuf/wkt'

import { t } from '../../shared/i18n'

const UID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/
const POSITIVE_ID_PATTERN = /^[1-9][0-9]*$/
const CURSOR_PATTERN = /^-?\d{1,19}:[1-9]\d{0,18}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const MAX_RANGE_MS = 90 * 24 * 60 * 60 * 1000

function utcMidnight(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(t('error.dateFormat'))
  }
  return date
}

export function uid(value: string): string {
  const normalized = value.trim()
  if (!UID_PATTERN.test(normalized)) {
    throw new Error(t('error.invalidUid'))
  }
  return normalized
}

export function positiveId(value: string): bigint {
  if (!POSITIVE_ID_PATTERN.test(value)) {
    throw new Error(t('error.invalidId'))
  }
  return BigInt(value)
}

export function limitParam(value: number | undefined, fallback: number): number {
  const normalized = value ?? fallback
  if (!Number.isInteger(normalized) || normalized < 1 || normalized > 51) {
    throw new Error(t('error.limitRange'))
  }
  return normalized
}

export function cursorParam(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  if (!normalized) {
    return undefined
  }
  if (!CURSOR_PATTERN.test(normalized)) {
    throw new Error(t('error.cursorInvalid'))
  }
  return normalized
}

export function dateParam(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  if (!normalized) {
    return undefined
  }
  if (!DATE_PATTERN.test(normalized)) {
    throw new Error(t('error.dateFormat'))
  }
  utcMidnight(normalized)
  return normalized
}

export function timeRange(
  start: string | undefined,
  end: string | undefined,
): { startTime?: Timestamp; endTime?: Timestamp } {
  const startDate = start ? utcMidnight(start) : undefined
  const endExclusive = end
    ? new Date(utcMidnight(end).getTime() + 24 * 60 * 60 * 1000)
    : undefined

  if (startDate && endExclusive) {
    if (startDate.getTime() >= endExclusive.getTime()) {
      throw new Error(t('error.timeRangeOrder'))
    }
    if (endExclusive.getTime() - startDate.getTime() > MAX_RANGE_MS) {
      throw new Error(t('error.timeRangeMax'))
    }
  }

  return {
    startTime: startDate ? timestampFromDate(startDate) : undefined,
    endTime: endExclusive ? timestampFromDate(endExclusive) : undefined,
  }
}

export function isoParam(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  if (!normalized) {
    return undefined
  }
  if (Number.isNaN(new Date(normalized).getTime())) {
    throw new Error(t('error.dateFormat'))
  }
  return normalized
}

export function timestampParam(value: string | undefined): Timestamp | undefined {
  const normalized = isoParam(value)
  return normalized ? timestampFromDate(new Date(normalized)) : undefined
}
