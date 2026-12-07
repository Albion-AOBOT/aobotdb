import type { ReactNode } from 'react'

import { Card } from './Card'
import { Icon } from './Icon'

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-lg border-2 border-ink bg-highlight text-on-accent shadow-brutal-xs -rotate-3"
      >
        <Icon name="star" size={24} />
      </span>
      <p className="font-display text-lg font-bold">{title}</p>
      {description ? <p className="max-w-lg text-sm text-muted-fg">{description}</p> : null}
      {action}
    </Card>
  )
}
