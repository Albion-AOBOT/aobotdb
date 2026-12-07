export function formatNumber(value?: string | number): string {
  if (value === undefined || value === '') {
    return '—'
  }
  const number = Number(value)
  return Number.isFinite(number) ? number.toLocaleString('en-US') : '—'
}

export function formatDateTime(iso?: string): string {
  if (!iso) {
    return '—'
  }
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return '—'
  }
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`
}

export function formatKd(kills: string, deaths: string): string {
  if (Number(deaths) === 0) {
    return `${formatNumber(kills)} / —`
  }
  return `${formatNumber(kills)} / ${formatNumber(deaths)}`
}
