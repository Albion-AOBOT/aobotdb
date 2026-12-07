import type { BattleView, GameEventView } from '../../shared/view-types'

export type BattleParticipantStatsView = {
  uid: string
  name: string
  guildName?: string
  allianceName?: string
  kills: string
  deaths: string
  killFame: string
  damage: string
  healing: string
  roles: string[]
}

function sum(current: string, value?: string): string {
  if (!value) {
    return current
  }
  return (BigInt(current) + BigInt(value)).toString()
}

export function buildBattleParticipantStats(
  battle: BattleView,
  events: GameEventView[],
): BattleParticipantStatsView[] {
  const stats = new Map<string, BattleParticipantStatsView>()

  for (const player of battle.players) {
    stats.set(player.id, {
      uid: player.id,
      name: player.name,
      guildName: player.guildName,
      allianceName: player.allianceName,
      kills: player.kills,
      deaths: player.deaths,
      killFame: player.killFame,
      damage: '0',
      healing: '0',
      roles: [],
    })
  }

  for (const event of events) {
    const entries = event.participants.length > 0 ? event.participants : event.groupMembers
    for (const entry of entries) {
      const participant = entry.participant
      if (!participant.uid) {
        continue
      }
      const existing = stats.get(participant.uid) ?? {
        uid: participant.uid,
        name: participant.name,
        guildName: participant.guildName,
        allianceName: participant.allianceName,
        kills: '0',
        deaths: '0',
        killFame: '0',
        damage: '0',
        healing: '0',
        roles: [],
      }
      existing.damage = sum(existing.damage, participant.damageDone)
      existing.healing = sum(existing.healing, participant.supportHealingDone)
      if (entry.role && !existing.roles.includes(entry.role)) {
        existing.roles.push(entry.role)
      }
      stats.set(participant.uid, existing)
    }
  }

  return [...stats.values()].sort((left, right) => {
    const damageDelta = BigInt(right.damage) - BigInt(left.damage)
    if (damageDelta !== 0n) {
      return damageDelta > 0n ? 1 : -1
    }
    const fameDelta = BigInt(right.killFame) - BigInt(left.killFame)
    return fameDelta > 0n ? 1 : fameDelta < 0n ? -1 : 0
  })
}
