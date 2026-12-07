import type { Battle, GameEvent, PlayerDeath, PlayerKill } from '../../gen/aobot/api/v1/gameinfo_pb'
import type { BattleView, DeathEventView, GameEventView } from '../../shared/view-types'
import {
  big,
  toCombatParticipant,
  toDeathParticipant,
  toIso,
} from './views.server'

export function toBattleView(battle: Battle): BattleView {
  return {
    id: battle.id.toString(),
    startTime: toIso(battle.startTime),
    endTime: toIso(battle.endTime),
    timeout: battle.timeout,
    totalKills: battle.totalKills.toString(),
    totalFame: battle.totalFame.toString(),
    players: Object.values(battle.players).map((player) => ({
      id: player.id,
      name: player.name,
      guildId: player.guildId,
      guildName: player.guildName,
      allianceId: player.allianceId,
      allianceName: player.allianceName,
      kills: player.kills.toString(),
      deaths: player.deaths.toString(),
      killFame: player.killFame.toString(),
    })),
    guilds: Object.values(battle.guilds).map((guild) => ({
      id: guild.id,
      name: guild.name,
      kills: guild.kills.toString(),
      deaths: guild.deaths.toString(),
      killFame: guild.killFame.toString(),
      allianceId: guild.allianceId,
      allianceName: guild.allianceName,
    })),
    alliances: Object.values(battle.alliances).map((alliance) => ({
      id: alliance.id,
      name: alliance.name,
      kills: alliance.kills.toString(),
      deaths: alliance.deaths.toString(),
      killFame: alliance.killFame.toString(),
    })),
  }
}

export function toGameEventView(event: GameEvent): GameEventView {
  return {
    eventId: event.eventId.toString(),
    occurredAt: toIso(event.occurredAt),
    type: event.type,
    location: event.location,
    battleId: big(event.battleId),
    totalVictimKillFame: event.totalVictimKillFame.toString(),
    killer: event.killer ? toCombatParticipant(event.killer) : undefined,
    victim: event.victim ? toCombatParticipant(event.victim) : undefined,
    participants: event.participants.flatMap((entry) =>
      entry.participant
        ? [{ participant: toCombatParticipant(entry.participant), role: entry.role }]
        : [],
    ),
    groupMembers: event.groupMembers.flatMap((entry) =>
      entry.participant
        ? [{ participant: toCombatParticipant(entry.participant), role: entry.role }]
        : [],
    ),
  }
}

export function toDeathEventView(event: PlayerDeath | PlayerKill): DeathEventView {
  return {
    eventId: event.eventId.toString(),
    occurredAt: toIso(event.occurredAt),
    battleId: big(event.battleId),
    totalVictimKillFame: event.totalVictimKillFame.toString(),
    killArea: event.killArea,
    numberOfParticipants: big(event.numberOfParticipants),
    groupMemberCount: big(event.groupMemberCount),
    killer: event.killer ? toDeathParticipant(event.killer) : undefined,
    victim: event.victim ? toDeathParticipant(event.victim) : undefined,
  }
}
