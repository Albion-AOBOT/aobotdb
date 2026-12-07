import { useEffect, useState } from 'react'

import { t } from '../i18n'
import { applyTheme, readTheme, systemPrefersDark, writeTheme } from '../theme'
import { Button } from './Button'

import type { ThemeMode } from '../theme'

const labels: Record<ThemeMode, string> = {
  light: t('theme.light'),
  dark: t('theme.dark'),
  system: t('theme.system'),
}

const order: ThemeMode[] = ['light', 'dark', 'system']

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode | null>(null)

  useEffect(() => {
    const initial = readTheme()
    setMode(initial)
    applyTheme(initial)
  }, [])

  useEffect(() => {
    if (mode !== 'system') {
      return
    }
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const listener = () => applyTheme('system')
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  }, [mode])

  function handleClick() {
    const current = mode ?? readTheme()
    const next = order[(order.indexOf(current) + 1) % order.length] ?? 'system'
    setMode(next)
    writeTheme(next)
    applyTheme(next)
  }

  const currentLabel = mode ? labels[mode] : t('theme.label')

  return (
    <Button
      aria-label={
        mode ? t('theme.aria', { mode: currentLabel }) : t('theme.label')
      }
      className="min-w-[7.5rem]"
      onClick={handleClick}
      size="sm"
      variant="secondary"
    >
      {currentLabel}
      {mode === 'system' && systemPrefersDark() ? t('theme.systemDark') : ''}
    </Button>
  )
}
