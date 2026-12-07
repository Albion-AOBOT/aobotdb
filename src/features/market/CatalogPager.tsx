import { t } from '../../shared/i18n'
import { buttonStyles } from '../../shared/ui/Button'
import { cn } from '../../shared/ui/cn'

type SearchValues = Record<string, string | number | undefined>

function buildHref(basePath: string, search: SearchValues, target: number): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search)) {
    if (key === 'page') {
      continue
    }
    if (value !== undefined && value !== '') {
      params.set(key, String(value))
    }
  }
  if (target > 1) {
    params.set('page', String(target))
  }
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

export function CatalogPager({
  basePath,
  search,
  page,
  allPages,
}: {
  basePath: string
  search: SearchValues
  page: number
  allPages: number
}) {
  if (allPages <= 1) {
    return null
  }

  const canGoBack = page > 1
  const canGoForward = page < allPages

  return (
    <nav className="flex flex-wrap items-center justify-center gap-3 text-sm">
      <a
        aria-disabled={!canGoBack}
        className={cn(
          buttonStyles('secondary', 'sm'),
          !canGoBack && 'pointer-events-none opacity-70',
        )}
        href={buildHref(basePath, search, Math.max(1, page - 1))}
      >
        {t('common.previous')}
      </a>
      <span className="font-bold tabular-nums text-muted-fg">
        {t('market.pageInfo', { page, total: allPages })}
      </span>
      <a
        aria-disabled={!canGoForward}
        className={cn(
          buttonStyles('secondary', 'sm'),
          !canGoForward && 'pointer-events-none opacity-70',
        )}
        href={buildHref(basePath, search, Math.min(allPages, page + 1))}
      >
        {t('common.next')}
      </a>
    </nav>
  )
}
