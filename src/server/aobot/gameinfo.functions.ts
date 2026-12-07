import { createServerFn } from '@tanstack/react-start'

import { LOCALE, t } from '../../shared/i18n'
import type { CursorPage, BattleView, GameEventView } from '../../shared/view-types'

import { callOptions, gameInfo } from './client.server'
import { throwPublicError } from './errors.server'
import { toBattleView, toDeathEventView, toGameEventView } from './battle.views.server'
import {
  cursorParam,
  dateParam,
  isoParam,
  limitParam,
  positiveId,
  timeRange,
  timestampParam,
  uid,
} from './params.server'
import {
  toAllianceView,
  toGameInfoStatusView,
  toGuildMemberView,
  toGuildView,
  toMembershipHistoryView,
  toPlayerView,
  toSearchView,
} from './views.server'

export const searchEntities = createServerFn({ method: 'GET' })
  .validator((data: { q: string }) => {
    const q = data.q?.trim() ?? ''
    if (q.length < 1 || q.length > 100) {
      throw new Error(t('error.queryLength'))
    }
    return { q }
  })
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().search({ query: data.q }, callOptions())
      return toSearchView(response)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listBattles = createServerFn({ method: 'GET' })
  .validator(
    (data: {
      limit?: number
      cursor?: string
      guildId?: string
      allianceId?: string
      playerId?: string
      start?: string
      end?: string
    }) => ({
      limit: limitParam(data.limit, 20),
      cursor: cursorParam(data.cursor),
      guildId: data.guildId ? uid(data.guildId) : undefined,
      allianceId: data.allianceId ? uid(data.allianceId) : undefined,
      playerId: data.playerId ? uid(data.playerId) : undefined,
      start: dateParam(data.start),
      end: dateParam(data.end),
    }),
  )
  .handler(async ({ data }): Promise<CursorPage<BattleView>> => {
    try {
      const response = await gameInfo().listBattles(
        {
          limit: data.limit,
          ...(data.cursor ? { cursor: data.cursor } : {}),
          ...(data.guildId ? { guildId: data.guildId } : {}),
          ...(data.allianceId ? { allianceId: data.allianceId } : {}),
          ...(data.playerId ? { playerId: data.playerId } : {}),
          ...timeRange(data.start, data.end),
        },
        callOptions(),
      )
      return {
        items: response.battles.map(toBattleView),
        nextCursor: response.nextCursor,
      }
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getBattle = createServerFn({ method: 'GET' })
  .validator((data: { battleId: string }) => ({ battleId: positiveId(data.battleId) }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().getBattle({ battleId: data.battleId }, callOptions())
      if (!response.battle) {
        throw new Error(t('error.battleNotFound'))
      }
      return toBattleView(response.battle)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listEvents = createServerFn({ method: 'GET' })
  .validator(
    (data: {
      limit?: number
      cursor?: string
      guildId?: string
      battleId?: string
      start?: string
      end?: string
    }) => ({
      limit: limitParam(data.limit, 20),
      cursor: cursorParam(data.cursor),
      guildId: data.guildId ? uid(data.guildId) : undefined,
      battleId: data.battleId ? positiveId(data.battleId) : undefined,
      start: dateParam(data.start),
      end: dateParam(data.end),
    }),
  )
  .handler(async ({ data }): Promise<CursorPage<GameEventView>> => {
    try {
      const response = await gameInfo().listEvents(
        {
          limit: data.limit,
          language: LOCALE,
          ...(data.cursor ? { cursor: data.cursor } : {}),
          ...(data.guildId ? { guildId: data.guildId } : {}),
          ...(data.battleId ? { battleId: data.battleId } : {}),
          ...timeRange(data.start, data.end),
        },
        callOptions(),
      )
      return {
        items: response.events.map(toGameEventView),
        nextCursor: response.nextCursor,
      }
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getEvent = createServerFn({ method: 'GET' })
  .validator((data: { eventId: string; occurredAt?: string }) => ({
    eventId: positiveId(data.eventId),
    occurredAt: isoParam(data.occurredAt),
  }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().getEvent(
        {
          eventId: data.eventId,
          language: LOCALE,
          ...(data.occurredAt ? { occurredAt: timestampParam(data.occurredAt) } : {}),
        },
        callOptions(),
      )
      if (!response.event) {
        throw new Error(t('error.eventNotFound'))
      }
      return toGameEventView(response.event)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getPlayer = createServerFn({ method: 'GET' })
  .validator((data: { uid: string }) => ({ uid: uid(data.uid) }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().getPlayer({ uid: data.uid }, callOptions())
      if (!response.player) {
        throw new Error(t('error.playerNotFound'))
      }
      return toPlayerView(response.player)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listPlayerDeaths = createServerFn({ method: 'GET' })
  .validator((data: { uid: string; limit?: number }) => ({
    uid: uid(data.uid),
    limit: limitParam(data.limit, 10),
  }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().listPlayerDeaths(
        { uid: data.uid, limit: data.limit, language: LOCALE },
        callOptions(),
      )
      return response.deaths.map(toDeathEventView)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listPlayerKills = createServerFn({ method: 'GET' })
  .validator((data: { uid: string; limit?: number }) => ({
    uid: uid(data.uid),
    limit: limitParam(data.limit, 10),
  }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().listPlayerKills(
        { uid: data.uid, limit: data.limit, language: LOCALE },
        callOptions(),
      )
      return response.kills.map(toDeathEventView)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getPlayerMembership = createServerFn({ method: 'GET' })
  .validator((data: { uid: string }) => ({ uid: uid(data.uid) }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().getPlayerMembershipHistory(
        { uid: data.uid },
        callOptions(),
      )
      return toMembershipHistoryView(response.membership)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getGuild = createServerFn({ method: 'GET' })
  .validator((data: { uid: string }) => ({ uid: uid(data.uid) }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().getGuild({ uid: data.uid }, callOptions())
      if (!response.guild) {
        throw new Error(t('error.guildNotFound'))
      }
      return toGuildView(response.guild)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const listGuildMembers = createServerFn({ method: 'GET' })
  .validator((data: { uid: string }) => ({ uid: uid(data.uid) }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().listGuildMembers({ uid: data.uid }, callOptions())
      return response.members.map(toGuildMemberView)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getAlliance = createServerFn({ method: 'GET' })
  .validator((data: { uid: string }) => ({ uid: uid(data.uid) }))
  .handler(async ({ data }) => {
    try {
      const response = await gameInfo().getAlliance({ uid: data.uid }, callOptions())
      if (!response.alliance) {
        throw new Error(t('error.allianceNotFound'))
      }
      return toAllianceView(response.alliance)
    } catch (error) {
      throwPublicError(error)
    }
  })

export const getGameInfoStatus = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const response = await gameInfo().getGameInfoStatus({}, callOptions())
    return toGameInfoStatusView(response.status)
  } catch (error) {
    throwPublicError(error)
  }
})
