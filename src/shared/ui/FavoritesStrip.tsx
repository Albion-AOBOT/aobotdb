import { t } from '../i18n'
import { useFavorites } from '../favorites'
import { Badge } from './Badge'
import { SectionHeader } from './SectionHeader'

const kindLabels = {
  player: t('column.player'),
  guild: t('column.guild'),
  alliance: t('column.alliance'),
  battle: t('nav.battles'),
  kill: t('nav.kills'),
}

export function FavoritesStrip() {
  const favorites = useFavorites()

  if (favorites.length === 0) {
    return null
  }

  const sorted = [...favorites].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 8)

  return (
    <section className="space-y-3">
      <SectionHeader title={t('favorites.title')} description={t('favorites.description')} />
      <div className="flex flex-wrap gap-2">
        {sorted.map((favorite) => (
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-sm font-bold shadow-brutal-xs transition hover:-translate-y-0.5 hover:shadow-brutal sm:min-h-0"
            href={favorite.href}
            key={`${favorite.kind}-${favorite.id}`}
          >
            <Badge tone="highlight">{kindLabels[favorite.kind]}</Badge>
            {favorite.name}
          </a>
        ))}
      </div>
    </section>
  )
}
