import { LOCALE } from '../../shared/i18n'
import type { CatalogFamilyView, CatalogItemView } from '../../shared/view-types'

import { callOptions, market } from './client.server'

const TTL_MS = 60 * 60 * 1000
const PAGE_SIZE = 24

type Snapshot = {
  families: CatalogFamilyView[]
  fetchedAt: number
}

type FamilyPage = {
  items: CatalogFamilyView[]
  page: number
  total: number
  allPages: number
}

let cached: Snapshot | undefined
let inflight: Promise<Snapshot> | undefined

function buildFamilies(items: CatalogItemView[]): CatalogFamilyView[] {
  const byBase = new Map<string, CatalogFamilyView>()

  for (const item of items) {
    const at = item.id.indexOf('@')
    const base = at >= 0 ? item.id.slice(0, at) : item.id
    const suffix = at >= 0 ? Number(item.id.slice(at + 1)) : 0
    const enchant = Number.isInteger(suffix) && suffix >= 0 ? suffix : 0
    const existing = byBase.get(base)

    if (!existing) {
      byBase.set(base, {
        id: base,
        name: item.name,
        pinyin: item.pinyin,
        pyAbbr: item.pyAbbr,
        tier: item.tier,
        enchants: [enchant],
      })
      continue
    }

    existing.enchants.push(enchant)
    if (enchant === 0) {
      existing.name = item.name ?? existing.name
      existing.pinyin = item.pinyin || existing.pinyin
      existing.pyAbbr = item.pyAbbr || existing.pyAbbr
      existing.tier = item.tier ?? existing.tier
    }
  }

  for (const family of byBase.values()) {
    family.enchants = [...new Set(family.enchants)].sort((left, right) => left - right)
  }

  return [...byBase.values()]
}

async function fetchSnapshot(): Promise<Snapshot> {
  const response = await market().listItemCatalog({ language: LOCALE }, callOptions())
  const items = response.items.map((item) => ({
    id: item.id,
    name: item.name,
    pinyin: item.pinyin,
    pyAbbr: item.pyAbbr,
    tier: item.tier,
  }))
  const snapshot = { families: buildFamilies(items), fetchedAt: Date.now() }
  cached = snapshot
  return snapshot
}

async function load(): Promise<Snapshot> {
  if (cached && Date.now() - cached.fetchedAt < TTL_MS) {
    return cached
  }
  inflight ??= fetchSnapshot().finally(() => {
    inflight = undefined
  })
  return inflight
}

export async function catalogFamilies(): Promise<CatalogFamilyView[]> {
  return (await load()).families
}

export function searchFamilies(
  families: CatalogFamilyView[],
  query: { q: string; tier?: number; page: number },
): FamilyPage {
  const needle = query.q.trim().toLowerCase()
  const filtered = families.filter((family) => {
    if (query.tier !== undefined && family.tier !== query.tier) {
      return false
    }
    if (!needle) {
      return true
    }
    return (
      family.id.toLowerCase().includes(needle) ||
      (family.name?.toLowerCase().includes(needle) ?? false) ||
      family.pinyin.toLowerCase().includes(needle) ||
      family.pyAbbr.toLowerCase().includes(needle)
    )
  })

  const sorted = [...filtered].sort(
    (left, right) => (right.tier ?? -1) - (left.tier ?? -1) || left.id.localeCompare(right.id),
  )
  const total = sorted.length
  const allPages = Math.ceil(total / PAGE_SIZE)
  const page = Math.min(Math.max(query.page, 1), Math.max(1, allPages))
  const start = (page - 1) * PAGE_SIZE

  return {
    items: sorted.slice(start, start + PAGE_SIZE),
    page,
    total,
    allPages,
  }
}
