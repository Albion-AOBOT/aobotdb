import type { CallOptions, Client, Interceptor, Transport } from '@connectrpc/connect'
import { createClient } from '@connectrpc/connect'
import { createGrpcTransport } from '@connectrpc/connect-node'

import { GameInfoService } from '../../gen/aobot/api/v1/gameinfo_pb'
import { ImageService } from '../../gen/aobot/api/v1/image_pb'
import { MarketService } from '../../gen/aobot/api/v1/market_pb'
import { BroadcastService } from '../../gen/aobot/api/v1/sync_pb'
import { HealthService, SystemService } from '../../gen/aobot/api/v1/system_pb'

function requiredEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not set`)
  }
  return value
}

const authInterceptor: Interceptor = (next) => async (request) => {
  request.header.set('x-api-key', requiredEnv('AOBOT_API_KEY'))
  return next(request)
}

const requestIdInterceptor: Interceptor = (next) => async (request) => {
  request.header.set('x-request-id', crypto.randomUUID())
  return next(request)
}

let transport: Transport | undefined
let gameInfoClient: Client<typeof GameInfoService> | undefined
let marketClient: Client<typeof MarketService> | undefined
let healthClient: Client<typeof HealthService> | undefined
let systemClient: Client<typeof SystemService> | undefined
let imageClient: Client<typeof ImageService> | undefined
let broadcastClient: Client<typeof BroadcastService> | undefined

function getTransport(): Transport {
  if (!transport) {
    transport = createGrpcTransport({
      baseUrl: requiredEnv('AOBOT_GRPC_URL'),
      interceptors: [authInterceptor, requestIdInterceptor],
    })
  }
  return transport
}

export function gameInfo(): Client<typeof GameInfoService> {
  gameInfoClient ??= createClient(GameInfoService, getTransport())
  return gameInfoClient
}

export function market(): Client<typeof MarketService> {
  marketClient ??= createClient(MarketService, getTransport())
  return marketClient
}

export function health(): Client<typeof HealthService> {
  healthClient ??= createClient(HealthService, getTransport())
  return healthClient
}

export function system(): Client<typeof SystemService> {
  systemClient ??= createClient(SystemService, getTransport())
  return systemClient
}

export function image(): Client<typeof ImageService> {
  imageClient ??= createClient(ImageService, getTransport())
  return imageClient
}

export function broadcast(): Client<typeof BroadcastService> {
  broadcastClient ??= createClient(BroadcastService, getTransport())
  return broadcastClient
}

export function callOptions(): CallOptions {
  return {
    timeoutMs: Number(process.env.AOBOT_REQUEST_TIMEOUT_MS ?? 8000),
  }
}
