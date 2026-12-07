import type { ReactNode } from 'react'

import { cn } from './cn'

export type BadgeTone =
  | 'accent'
  | 'info'
  | 'highlight'
  | 'alliance'
  | 'success'
  | 'danger'
  | 'neutral'

const tones: Record<BadgeTone, string> = {
  accent: 'bg-accent text-on-accent',
  info: 'bg-info text-on-accent',
  highlight: 'bg-highlight text-on-accent',
  alliance: 'bg-alliance text-on-accent',
  success: 'bg-success text-on-accent',
  danger: 'bg-danger text-on-danger',
  neutral: 'bg-surface-2 text-ink',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border-2 border-ink px-2 py-0.5 text-xs font-bold',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
