export const battleSearch = {
  guildId: '',
  allianceId: '',
  playerId: '',
  start: '',
  end: '',
}

export const killSearch = { guildId: '', start: '', end: '' }

export const itemCatalogSearch = { q: '', tier: 0, page: 1 }

export const itemDetailSearch = {
  enchant: 0,
  quality: 0,
  city: '',
  side: 'UNSPECIFIED',
  range: 'UNSPECIFIED',
}

export const goldSearch = { count: 30, date: '', endDate: '' }

export function stringParam(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function numberParam(value: unknown, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}
