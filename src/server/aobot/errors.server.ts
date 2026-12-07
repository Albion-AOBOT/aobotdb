import { Code, ConnectError } from '@connectrpc/connect'

import { t } from '../../shared/i18n'

const publicMessages: Partial<Record<Code, string>> = {
  [Code.NotFound]: t('error.notFound'),
  [Code.InvalidArgument]: t('error.invalidArgument'),
  [Code.Unauthenticated]: t('error.unauthenticated'),
  [Code.ResourceExhausted]: t('error.rateLimited'),
  [Code.Unavailable]: t('error.unavailable'),
  [Code.DeadlineExceeded]: t('error.timeout'),
  [Code.Internal]: t('error.internal'),
}

export function throwPublicError(error: unknown): never {
  if (error instanceof ConnectError) {
    const requestId = error.metadata.get('x-request-id')
    const message = publicMessages[error.code] ?? t('error.requestFailed')
    throw new Error(requestId ? `${message}（${t('error.requestId', { id: requestId })}）` : message)
  }
  if (error instanceof Error) {
    throw error
  }
  throw new Error(t('error.unknown'))
}
