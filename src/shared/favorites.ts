import { useSyncExternalStore } from 'react'

export type FavoriteKind = 'player' | 'guild' | 'alliance' | 'battle' | 'kill'

export type Favorite = {
  kind: FavoriteKind
  id: string
  name: string
  href: string
  addedAt: string
}

export const FAVORITES_KEY = 'aobotdb-favorites-v1'
const FAVORITES_EVENT = 'aobotdb:favorites'

const kinds: FavoriteKind[] = ['player', 'guild', 'alliance', 'battle', 'kill']

function isFavorite(value: unknown): value is Favorite {
  if (!value || typeof value !== 'object') {
    return false
  }
  const record = value as Record<string, unknown>
  return (
    typeof record.kind === 'string' &&
    kinds.includes(record.kind as FavoriteKind) &&
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.href === 'string' &&
    typeof record.addedAt === 'string'
  )
}

export function readFavorites(): Favorite[] {
  if (typeof window === 'undefined') {
    return []
  }
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isFavorite) : []
  } catch {
    return []
  }
}

export function writeFavorites(favorites: Favorite[]): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    window.dispatchEvent(new Event(FAVORITES_EVENT))
  } catch {
    return
  }
}

export function toggleFavorite(favorite: Omit<Favorite, 'addedAt'>): boolean {
  const favorites = readFavorites()
  const exists = favorites.some(
    (entry) => entry.kind === favorite.kind && entry.id === favorite.id,
  )
  if (exists) {
    writeFavorites(
      favorites.filter((entry) => !(entry.kind === favorite.kind && entry.id === favorite.id)),
    )
    return false
  }
  writeFavorites([...favorites, { ...favorite, addedAt: new Date().toISOString() }])
  return true
}

let cache: Favorite[] = []
let hydrated = false

function getSnapshot(): Favorite[] {
  if (!hydrated) {
    cache = readFavorites()
    hydrated = true
  }
  return cache
}

const EMPTY_FAVORITES: Favorite[] = []

function getServerSnapshot(): Favorite[] {
  return EMPTY_FAVORITES
}

function subscribe(callback: () => void): () => void {
  const update = () => {
    cache = readFavorites()
    callback()
  }
  window.addEventListener(FAVORITES_EVENT, update)
  window.addEventListener('storage', update)
  return () => {
    window.removeEventListener(FAVORITES_EVENT, update)
    window.removeEventListener('storage', update)
  }
}

export function useFavorites(): Favorite[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function isFavorited(favorites: Favorite[], kind: FavoriteKind, id: string): boolean {
  return favorites.some((entry) => entry.kind === kind && entry.id === id)
}
