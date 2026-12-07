import { t } from './index'
import type { MessageKey } from './index'

const roleKeys: Record<string, MessageKey> = {
  participant: 'role.participant',
  group_member: 'role.groupMember',
}

const areaKeys: Record<string, MessageKey> = {
  OPEN_WORLD: 'location.openWorld',
}

const eventTypeKeys: Record<string, MessageKey> = {
  KILL: 'event.kill',
}

export function roleLabel(role: string): string {
  const key = roleKeys[role]
  return key ? t(key) : role
}

export function areaLabel(area: string): string {
  const key = areaKeys[area]
  return key ? t(key) : area
}

export function eventTypeLabel(type: string): string {
  const key = eventTypeKeys[type]
  return key ? t(key) : type
}
