import { createServerFn } from '@tanstack/react-start'

import { t } from '../../shared/i18n'

import { catalogFamilies, searchFamilies } from './catalog.server'
import { throwPublicError } from './errors.server'

export const listItemFamilies = createServerFn({ method: 'GET' })
  .validator((data: { q?: string; tier?: number; page?: number }) => {
    const q = (data.q ?? '').trim().slice(0, 50)
    const tier = data.tier
    if (tier !== undefined && (!Number.isInteger(tier) || tier < 1 || tier > 8)) {
      throw new Error(t('error.tierRange'))
    }
    const page = data.page ?? 1
    if (!Number.isInteger(page) || page < 1 || page > 1000) {
      throw new Error(t('error.pageRange'))
    }
    return { q, tier, page }
  })
  .handler(async ({ data }) => {
    try {
      return searchFamilies(await catalogFamilies(), data)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getItemFamily = createServerFn({ method: 'GET' })
  .validator((data: { id: string }) => {
    const id = data.id.trim()
    if (!/^[A-Za-z0-9_]{1,128}$/.test(id)) {
      throw new Error(t('error.itemIdInvalid'))
    }
    return { id }
  })
  .handler(async ({ data }) => {
    try {
      return (await catalogFamilies()).find((family) => family.id === data.id)
    } catch (error) {
      throwPublicError(error)
    }
  })
