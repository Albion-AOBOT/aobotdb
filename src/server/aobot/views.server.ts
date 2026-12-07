import { toJson } from '@bufbuild/protobuf'
import type { JsonObject, JsonValue } from '@bufbuild/protobuf'
import { ListValueSchema, timestampDate } from '@bufbuild/protobuf/wkt'
import type { ListValue, Timestamp } from '@bufbuild/protobuf/wkt'

import type {
  Alliance,
  CombatParticipant,
  CurrentGuildMembership,
  DeathParticipant,
  GameInfoStatus,
  Guild,
  GuildMember,
  GuildMembershipRecord,
  MembershipHistory,
  Player,
  SearchResponse,
} from '../../gen/aobot/api/v1/gameinfo_pb'
import type {
  AllianceView,
  CombatParticipantView,
  DeathParticipantView,
  GameInfoStatusView,
  GuildMemberView,
  GuildView,
  ItemStackView,
  MembershipHistoryView,
  PlayerView,
  SearchView,
} from '../../shared/view-types'

export function toIso(timestamp?: Timestamp): string | undefined {
  return timestamp ? timestampDate(timestamp).toISOString() : undefined
}

export function big(value?: bigint): string | undefined {
  return value === undefined ? undefined : value.toString()
}

function toItemStack(value: JsonValue | undefined): ItemStackView | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return undefined
  }
  const type = value['Type']
  if (typeof type !== 'string' || type.length === 0) {
    return undefined
  }
  const count = value['Count']
  const quality = value['Quality']
  const localizedName = value['LocalizedName']
  return {
    type,
    name:
      typeof localizedName === 'string' && localizedName.length > 0
        ? localizedName
        : undefined,
    count: typeof count === 'number' ? count : 1,
    quality: typeof quality === 'number' ? quality : 0,
  }
}

export function toEquipment(equipment?: JsonObject): Record<string, ItemStackView> {
  const result: Record<string, ItemStackView> = {}
  for (const [slot, value] of Object.entries(equipment ?? {})) {
    const stack = toItemStack(value)
    if (stack) {
      result[slot] = stack
    }
  }
  return result
}

export function toInventory(inventory?: ListValue): ItemStackView[] {
  if (!inventory) {
    return []
  }
  const values = toJson(ListValueSchema, inventory)
  return Array.isArray(values)
    ? values
        .map((value) => toItemStack(value))
        .filter((value): value is ItemStackView => value !== undefined)
    : []
}

export function toCombatParticipant(participant: CombatParticipant): CombatParticipantView {
  return {
    uid: participant.uid,
    name: participant.name,
    guildUid: participant.guildUid,
    guildName: participant.guildName,
    allianceUid: participant.allianceUid,
    allianceName: participant.allianceName,
    allianceTag: participant.allianceTag,
    avatar: participant.avatar,
    avatarRing: participant.avatarRing,
    killFame: big(participant.killFame),
    deathFame: big(participant.deathFame),
    damageDone: big(participant.damageDone),
    supportHealingDone: big(participant.supportHealingDone),
    equipment: toEquipment(participant.equipment),
    inventory: toInventory(participant.inventory),
  }
}

export function toDeathParticipant(participant: DeathParticipant): DeathParticipantView {
  return {
    uid: participant.uid,
    name: participant.name,
    guildUid: participant.guildUid,
    guildName: participant.guildName,
    allianceUid: participant.allianceUid,
    allianceName: participant.allianceName,
    averageItemPower: participant.averageItemPower,
    killFame: big(participant.killFame),
    deathFame: big(participant.deathFame),
    fameRatio: participant.fameRatio,
    avatar: participant.avatar,
    avatarRing: participant.avatarRing,
    equipment: toEquipment(participant.equipment),
    inventory: toInventory(participant.inventory),
  }
}

export function toPlayerView(player: Player): PlayerView {
  return {
    uid: player.uid,
    name: player.name,
    guildUid: player.guildUid,
    guildName: player.guildName,
    allianceUid: player.allianceUid,
    allianceName: player.allianceName,
    allianceTag: player.allianceTag,
    killFame: player.killFame.toString(),
    deathFame: player.deathFame.toString(),
    fameRatio: player.fameRatio,
    avatar: player.avatar,
    avatarRing: player.avatarRing,
    profileUpdatedAt: toIso(player.profileUpdatedAt),
  }
}

export function toGuildView(guild: Guild): GuildView {
  return {
    uid: guild.uid,
    name: guild.name,
    allianceUid: guild.allianceUid,
    allianceName: guild.allianceName,
    allianceTag: guild.allianceTag,
    founderUid: guild.founderUid,
    founderName: guild.founderName,
    founded: toIso(guild.founded),
    killFame: big(guild.killFame),
    deathFame: big(guild.deathFame),
    memberCount: big(guild.memberCount),
  }
}

export function toAllianceView(alliance: Alliance): AllianceView {
  return {
    uid: alliance.uid,
    name: alliance.name,
    tag: alliance.tag,
    numPlayers: big(alliance.numPlayers),
    guilds: alliance.guilds.map((guild) => ({ uid: guild.uid, name: guild.name })),
  }
}

export function toGuildMemberView(member: GuildMember): GuildMemberView {
  return {
    uid: member.uid,
    name: member.name,
    guildUid: member.guildUid,
    guildName: member.guildName,
    allianceUid: member.allianceUid,
    allianceName: member.allianceName,
    allianceTag: member.allianceTag,
    killFame: big(member.killFame),
    deathFame: big(member.deathFame),
    fameRatio: member.fameRatio,
    profileUpdatedAt: toIso(member.profileUpdatedAt),
  }
}

function toCurrentGuild(current: CurrentGuildMembership) {
  return {
    guildUid: current.guildUid,
    guildName: current.guildName,
    allianceUid: current.allianceUid,
    allianceName: current.allianceName,
    allianceTag: current.allianceTag,
    memberCount: big(current.memberCount),
    joinedAt: toIso(current.joinedAt),
    lastSeenAt: toIso(current.lastSeenAt),
  }
}

function toGuildHistoryRecord(record: GuildMembershipRecord) {
  return {
    guildUid: record.guildUid,
    guildName: record.guildName,
    memberCount: big(record.memberCount),
    joinedAt: toIso(record.joinedAt),
    leftAt: toIso(record.leftAt),
    leaveReason: record.leaveReason,
    lastSeenAt: toIso(record.lastSeenAt),
  }
}

export function toMembershipHistoryView(membership?: MembershipHistory): MembershipHistoryView {
  if (!membership) {
    return { history: [] }
  }
  return {
    currentGuild: membership.currentGuild ? toCurrentGuild(membership.currentGuild) : undefined,
    history: membership.history.map(toGuildHistoryRecord),
  }
}

export function toGameInfoStatusView(status?: GameInfoStatus): GameInfoStatusView {
  return {
    queue: (status?.queue ?? []).map((entry) => ({
      entityType: entry.entityType,
      tier: entry.tier,
      total: entry.total.toString(),
      due: entry.due.toString(),
    })),
  }
}

export function toSearchView(response: SearchResponse): SearchView {
  return {
    players: response.players.map(toPlayerView),
    guilds: response.guilds.map(toGuildView),
    alliances: response.alliances.map(toAllianceView),
  }
}
