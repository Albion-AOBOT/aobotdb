import { createServerFn } from '@tanstack/react-start'

import { callOptions, health } from './client.server'
import { throwPublicError } from './errors.server'
import { toReadinessView } from './system.views.server'

export const getReadiness = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const response = await health().getReadiness({}, callOptions())
    return toReadinessView(response)
  } catch (error) {
    throwPublicError(error)
  }
})
