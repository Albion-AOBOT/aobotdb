import { t } from '../i18n'
import { Button } from './Button'

export function LoadMore({
  hasMore,
  loading,
  count,
  onLoadMore,
}: {
  hasMore: boolean
  loading: boolean
  count: number
  onLoadMore: () => void
}) {
  if (hasMore) {
    return (
      <div className="flex justify-center">
        <Button disabled={loading} onClick={onLoadMore} size="sm" variant="secondary">
          {loading ? t('common.loading') : t('common.loadMore')}
        </Button>
      </div>
    )
  }

  if (count === 0) {
    return null
  }

  return <p className="text-center text-sm text-muted-fg">{t('common.allLoaded')}</p>
}
