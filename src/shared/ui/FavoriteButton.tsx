import { t } from '../i18n'
import { isFavorited, toggleFavorite, useFavorites } from '../favorites'
import type { FavoriteKind } from '../favorites'
import { Button } from './Button'

export function FavoriteButton({
  kind,
  id,
  name,
  href,
}: {
  kind: FavoriteKind
  id: string
  name: string
  href: string
}) {
  const favorites = useFavorites()
  const active = isFavorited(favorites, kind, id)

  return (
    <Button
      aria-pressed={active}
      onClick={() => toggleFavorite({ kind, id, name, href })}
      size="sm"
      variant={active ? 'primary' : 'secondary'}
    >
      <span aria-hidden="true">{active ? '♥' : '♡'}</span>
      {active ? t('common.favorited') : t('common.favorite')}
    </Button>
  )
}
