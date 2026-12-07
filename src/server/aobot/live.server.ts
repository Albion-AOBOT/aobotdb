import { LOCALE } from '../../shared/i18n'
import type { GameEventView } from '../../shared/view-types'

import { toGameEventView } from './battle.views.server'
import { broadcast } from './client.server'
import { toIso } from './views.server'

export type LiveFrame =
  | { kind: 'kill'; event: GameEventView }
  | { kind: 'heartbeat'; serverSeq: string; serverTime?: string }

export async function* liveFrames(signal: AbortSignal): AsyncGenerator<LiveFrame> {
  for await (const response of broadcast().subscribe({ language: LOCALE }, { signal })) {
    const frame = response.frame

    if (frame.case === 'heartbeat') {
      yield {
        kind: 'heartbeat',
        serverSeq: frame.value.serverSeq.toString(),
        serverTime: toIso(frame.value.serverTime),
      }
      continue
    }

    if (frame.case !== 'event') {
      continue
    }

    const payload = frame.value.payload?.kind
    if (payload?.case !== 'combatMemberReport') {
      continue
    }

    const event = payload.value.event
    if (!event) {
      continue
    }

    yield { kind: 'kill', event: toGameEventView(event) }
  }
}
