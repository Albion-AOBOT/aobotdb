import type { ReactNode } from 'react'

import { cn } from './cn'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  size = 'page',
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  size?: 'page' | 'hero'
  className?: string
}) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="min-w-0 flex-1 space-y-3">
        {eyebrow ? (
          <p className="inline-flex w-fit items-center rounded-md border-2 border-ink bg-highlight px-2 py-0.5 text-[11px] font-black uppercase tracking-[0.18em] text-on-accent shadow-brutal-xs">
            {eyebrow}
          </p>
        ) : null}
        <h1
          className={cn(
            'font-display font-black leading-[1.05] break-words text-balance',
            size === 'hero' ? 'text-4xl sm:text-5xl lg:text-6xl' : 'text-4xl sm:text-5xl',
          )}
        >
          {title}
        </h1>
        {description ? (
          <div className="max-w-2xl text-sm text-muted-fg sm:text-base">{description}</div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>
      ) : null}
    </header>
  )
}
