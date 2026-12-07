import { Code, ConnectError } from '@connectrpc/connect'
import { createFileRoute } from '@tanstack/react-router'

import { callOptions, image } from '../../../server/aobot/client.server'

const ITEM_ID_PATTERN = /^[A-Za-z0-9_@.-]{1,128}$/

const statusByCode: Partial<Record<Code, number>> = {
  [Code.NotFound]: 404,
  [Code.InvalidArgument]: 400,
  [Code.ResourceExhausted]: 429,
  [Code.Unavailable]: 503,
  [Code.DeadlineExceeded]: 504,
}

function intParam(value: string | null, fallback: number, min: number, max: number): number | null {
  if (value === null) {
    return fallback
  }
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : null
}

function textResponse(status: number, body: string): Response {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export const Route = createFileRoute('/api/items/$itemId')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        if (!ITEM_ID_PATTERN.test(params.itemId)) {
          return textResponse(400, 'invalid item id')
        }

        const search = new URL(request.url).searchParams
        const quality = intParam(search.get('quality'), 0, 0, 5)
        const size = intParam(search.get('size'), 32, 16, 217)
        if (quality === null || size === null) {
          return textResponse(400, 'invalid image query')
        }

        try {
          const response = await image().getItemImage(
            {
              itemId: params.itemId,
              quality,
              size,
            },
            callOptions(),
          )
          return new Response(new Blob([new Uint8Array(response.content)], {
            type: response.mimeType || 'image/png',
          }), {
            headers: {
              'Cache-Control': 'public, max-age=31536000, immutable',
              ETag: `"${response.sha256}"`,
            },
          })
        } catch (error) {
          if (error instanceof ConnectError) {
            const status = statusByCode[error.code] ?? 500
            return textResponse(status, 'image unavailable')
          }
          return textResponse(500, 'image unavailable')
        }
      },
    },
  },
})
