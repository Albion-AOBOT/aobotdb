import { useEffect, useState } from 'react'

import { t } from '../i18n'
import { Button } from './Button'

export function CopyButton({ value, label = t('common.copy') }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) {
      return
    }
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Button onClick={handleClick} size="sm" variant="secondary">
      {copied ? t('common.copied') : label}
    </Button>
  )
}
