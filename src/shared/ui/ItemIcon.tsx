import { useState } from 'react'

import { t } from '../i18n'
import { cn } from './cn'

export function ItemIcon({
  itemId,
  quality = 0,
  size = 32,
  className,
}: {
  itemId: string
  quality?: number
  size?: number
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span
        aria-label={t('equipment.itemAlt', { id: itemId })}
        className={cn(
          'inline-flex items-center justify-center rounded-md border-2 border-ink bg-surface-2 text-xs font-black text-muted-fg',
          className,
        )}
        style={{ width: size, height: size }}
        title={itemId}
      >
        ?
      </span>
    )
  }

  return (
    <img
      alt={t('equipment.itemAlt', { id: itemId })}
      className={cn('inline-block rounded-md', className)}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      src={`/api/items/${encodeURIComponent(itemId)}?quality=${quality}&size=${size}`}
      width={size}
    />
  )
}
