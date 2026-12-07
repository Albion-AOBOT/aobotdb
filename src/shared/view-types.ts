export type CursorPage<T> = {
  items: T[]
  nextCursor?: string
}

export type PlayerView = {
  uid: string
  name: string
  guildUid?: string
  guildName?: string
  allianceUid?: string
  allianceName?: string
  allianceTag?: string
  killFame: string
  deathFame: string
  fameRatio?: number
  avatar?: string
  avatarRing?: string
  profileUpdatedAt?: string
}

export type GuildView = {
  uid: string
  name: string
  allianceUid?: string
  allianceName?: string
  allianceTag?: string
  founderUid?: string
  founderName?: string
  founded?: string
  killFame?: string
  deathFame?: string
  memberCount?: string
}

export type AllianceView = {
  uid: string
  name?: string
  tag?: string
  numPlayers?: string
  guilds: { uid: string; name: string }[]
}

export type GuildMemberView = {
  uid: string
  name: string
  guildUid: string
  guildName: string
  allianceUid?: string
  allianceName?: string
  allianceTag?: string
  killFame?: string
  deathFame?: string
  fameRatio?: number
  profileUpdatedAt?: string
}

export type CurrentGuildView = {
  guildUid: string
  guildName: string
  allianceUid?: string
  allianceName?: string
  allianceTag?: string
  memberCount?: string
  joinedAt?: string
  lastSeenAt?: string
}

export type GuildHistoryRecordView = {
  guildUid: string
  guildName?: string
  memberCount?: string
  joinedAt?: string
  leftAt?: string
  leaveReason: number
  lastSeenAt?: string
}

export type MembershipHistoryView = {
  currentGuild?: CurrentGuildView
  history: GuildHistoryRecordView[]
}

export type BattlePlayerView = {
  id: string
  name: string
  guildId: string
  guildName: string
  allianceId: string
  allianceName: string
  kills: string
  deaths: string
  killFame: string
}

export type BattleGuildView = {
  id: string
  name: string
  kills: string
  deaths: string
  killFame: string
  allianceId: string
  allianceName: string
}

export type BattleAllianceView = {
  id: string
  name: string
  kills: string
  deaths: string
  killFame: string
}

export type BattleView = {
  id: string
  startTime?: string
  endTime?: string
  timeout: string
  totalKills: string
  totalFame: string
  players: BattlePlayerView[]
  guilds: BattleGuildView[]
  alliances: BattleAllianceView[]
}

export type ItemStackView = {
  type: string
  name?: string
  count: number
  quality: number
}

export type DeathParticipantView = {
  uid: string
  name: string
  guildUid?: string
  guildName?: string
  allianceUid?: string
  allianceName?: string
  averageItemPower?: number
  killFame?: string
  deathFame?: string
  fameRatio?: number
  avatar?: string
  avatarRing?: string
  equipment: Record<string, ItemStackView>
  inventory: ItemStackView[]
}

export type CombatParticipantView = {
  uid: string
  name: string
  guildUid?: string
  guildName?: string
  allianceUid?: string
  allianceName?: string
  allianceTag?: string
  avatar?: string
  avatarRing?: string
  killFame?: string
  deathFame?: string
  damageDone?: string
  supportHealingDone?: string
  equipment: Record<string, ItemStackView>
  inventory: ItemStackView[]
}

export type EventParticipantView = {
  participant: CombatParticipantView
  role: string
}

export type GameEventView = {
  eventId: string
  occurredAt?: string
  type: string
  location?: string
  battleId?: string
  totalVictimKillFame: string
  killer?: CombatParticipantView
  victim?: CombatParticipantView
  participants: EventParticipantView[]
  groupMembers: EventParticipantView[]
}

export type DeathEventView = {
  eventId: string
  occurredAt?: string
  battleId?: string
  totalVictimKillFame: string
  killArea?: string
  numberOfParticipants?: string
  groupMemberCount?: string
  killer?: DeathParticipantView
  victim?: DeathParticipantView
}

export type MarketOrderView = {
  region: string
  externalOrderId: string
  itemId: string
  city?: string
  cityName?: string
  quality: number
  enchant: number
  side: 'UNSPECIFIED' | 'SELL' | 'BUY'
  price: string
  amount: string
  observedAt?: string
  itemName?: string
}

export type MarketSellAverageView = {
  region: string
  itemId: string
  city?: string
  cityName?: string
  quality: number
  enchant: number
  avgPrice?: string
  amountSum: string
  sampleCount: string
  updatedAt?: string
  itemName?: string
}

export type GoldPointView = {
  timestamp?: string
  price: string
}

export type CatalogItemView = {
  id: string
  name?: string
  pinyin: string
  pyAbbr: string
  tier?: number
}

export type CatalogFamilyView = CatalogItemView & {
  enchants: number[]
}

export type QueueStatusView = {
  entityType: string
  tier: number
  total: string
  due: string
}

export type GameInfoStatusView = {
  queue: QueueStatusView[]
}

export type ReadinessView = {
  ready: boolean
  postgres: boolean
  warehouse: boolean
  archiveCache: boolean
}

export type SearchView = {
  players: PlayerView[]
  guilds: GuildView[]
  alliances: AllianceView[]
}
