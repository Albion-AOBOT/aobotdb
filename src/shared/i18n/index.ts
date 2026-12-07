import { messages } from './messages'
import type { MessageKey } from './messages'

export { LOCALE } from './messages'
export type { MessageKey }

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const template: string = messages[key]
  if (!params) {
    return template
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}
