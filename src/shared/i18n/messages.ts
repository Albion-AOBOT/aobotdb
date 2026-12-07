import { battles } from './messages/battles'
import { columns } from './messages/columns'
import { common } from './messages/common'
import { entities } from './messages/entities'

export const LOCALE = 'zh-CN'

export const messages = {
  ...common,
  ...columns,
  ...battles,
  ...entities,
} as const

export type MessageKey = keyof typeof messages
