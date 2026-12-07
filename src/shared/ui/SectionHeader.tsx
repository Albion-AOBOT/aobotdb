import type { ReactNode } from 'react'

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-[11px] font-black uppercase tracking-[0.22em] text-muted-fg">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-2xl font-black leading-tight sm:text-[28px]">{title}</h2>
        {description ? <p className="max-w-2xl text-sm text-muted-fg">{description}</p> : null}
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  )
}
