import { Link } from '@tanstack/react-router'

import { t } from '../i18n'
import { Button } from './Button'
import { Card } from './Card'

export function ErrorState({
  error,
  retry,
}: {
  error: unknown
  retry?: () => void
}) {
  const message = error instanceof Error ? error.message : String(error)

  return (
    <Card className="space-y-3" tone="danger">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-ink bg-danger font-black text-on-danger shadow-brutal-xs -rotate-3"
        >
          !
        </span>
        <div className="space-y-2">
          <p className="font-display text-lg font-bold text-danger">{t('common.requestFailed')}</p>
          <p className="break-words text-sm text-muted-fg">{message}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={retry ?? (() => window.location.reload())} variant="secondary">
          {t('common.retry')}
        </Button>
        <Link className="text-sm font-bold underline underline-offset-4" to="/">
          {t('common.backHome')}
        </Link>
      </div>
    </Card>
  )
}
