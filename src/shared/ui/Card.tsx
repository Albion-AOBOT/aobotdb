import type { ReactNode } from 'react'

import { cn } from './cn'

export type CardTone =
  | 'surface'
  | 'surface-2'
  | 'accent'
  | 'info'
  | 'highlight'
  | 'alliance'
  | 'success'
  | 'danger'

const tones: Record<CardTone, string> = {
  surface: 'border-ink bg-surface',
  'surface-2': 'border-ink bg-surface-2',
  accent: 'border-ink bg-accent text-on-accent',
  info: 'border-ink bg-info text-on-accent',
  highlight: 'border-ink bg-highlight text-on-accent',
  alliance: 'border-ink bg-alliance text-on-accent',
  success: 'border-ink bg-success text-on-accent',
  danger: 'border-danger bg-surface',
}

export function Card({
  tone = 'surface',
  className,
  children,
}: {
  tone?: CardTone
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('rounded-xl border-2 p-4 shadow-brutal', tones[tone], className)}>
      {children}
    </div>
  )
}
