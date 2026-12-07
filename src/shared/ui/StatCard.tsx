import type { ReactNode } from 'react'

import { Card } from './Card'
import type { CardTone } from './Card'
import { cn } from './cn'

const tones = {
  ink: 'text-ink',
  accent: 'text-accent-strong',
  positive: 'text-positive',
  danger: 'text-danger',
} as const

type StatTone = keyof typeof tones
type StatSurface = 'default' | Exclude<CardTone, 'danger'>

export function StatCard({
  label,
  value,
  tone = 'ink',
  surface = 'default',
}: {
  label: string
  value: ReactNode
  tone?: StatTone
  surface?: StatSurface
}) {
  const colored = surface !== 'default'
  return (
    <Card className="space-y-1 p-4" tone={surface === 'default' ? 'surface' : surface}>
      <p
        className={cn(
          'text-[11px] font-black uppercase tracking-[0.18em]',
          colored ? 'text-on-accent' : 'text-muted-fg',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'text-3xl font-black leading-none tabular-nums',
          colored ? 'text-on-accent' : tones[tone],
        )}
      >
        {value}
      </p>
    </Card>
  )
}
