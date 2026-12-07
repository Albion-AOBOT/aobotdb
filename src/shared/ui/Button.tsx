import type { ButtonHTMLAttributes } from 'react'

import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-bold transition-[translate,box-shadow,background-color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-70 disabled:shadow-none'

const variants: Record<Variant, string> = {
  primary: 'border-2 border-ink bg-accent text-on-accent shadow-brutal hover:shadow-brutal-lg',
  secondary: 'border-2 border-ink bg-surface text-ink shadow-brutal-xs hover:bg-highlight-soft hover:text-on-accent hover:shadow-brutal',
  ghost: 'border-2 border-transparent bg-transparent text-ink hover:border-ink hover:bg-surface-2',
  danger: 'border-2 border-ink bg-danger text-on-danger shadow-brutal hover:shadow-brutal-lg',
}

const sizes: Record<Size, string> = {
  sm: 'h-11 px-3 text-sm sm:h-9',
  md: 'h-11 px-4 text-sm',
}

export function buttonStyles(
  variant: Variant = 'primary',
  size: Size = 'md',
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className)
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button className={buttonStyles(variant, size, className)} type={type} {...props} />
  )
}
