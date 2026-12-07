import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import type { GameEventView } from './view-types'

type LiveMessage =
  | { kind: 'kill'; event: GameEventView }
  | { kind: 'heartbeat'; serverSeq: string; serverTime?: string }

export function useLiveKills(): void {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const source = new EventSource('/api/live')

    source.onmessage = (message) => {
      let payload: LiveMessage
      try {
        payload = JSON.parse(message.data) as LiveMessage
      } catch {
        return
      }
      if (payload.kind !== 'kill') {
        return
      }

      const event = payload.event
      queryClient.setQueryData<GameEventView[]>(['home-events'], (old = []) => {
        if (old.some((entry) => entry.eventId === event.eventId)) {
          return old
        }
        return [event, ...old].slice(0, 50)
      })
    }

    return () => source.close()
  }, [queryClient])
}
