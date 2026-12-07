export const AVERAGE_CITY_TOKENS = [
  'Thetford',
  'Lymhurst',
  'Bridgewatch',
  'Martlock',
  'FortSterling',
  'Brecilien',
  'Caerleon',
] as const

export const ORDER_CITY_TOKENS = [...AVERAGE_CITY_TOKENS, 'BlackMarket', 'other'] as const

export const CITY_LABELS: Record<string, string> = {
  FortSterling: 'Fort Sterling',
  BlackMarket: 'Black Market',
}

export function cityLabel(token: string): string {
  return CITY_LABELS[token] ?? token
}
