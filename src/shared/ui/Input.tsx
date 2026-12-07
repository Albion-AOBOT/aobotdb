import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react'

import { cn } from './cn'

const base =
  'h-11 w-full rounded-lg border-2 border-ink bg-surface px-3 text-sm text-ink placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus/60'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(base, className)} {...props} />
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(base, 'pr-8', className)} {...props}>
      {children}
    </select>
  )
}
