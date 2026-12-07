import { createFileRoute } from '@tanstack/react-router'

import { liveFrames } from '../../server/aobot/live.server'

const encoder = new TextEncoder()

export const Route = createFileRoute('/api/live')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const abort = new AbortController()
        let timer: ReturnType<typeof setInterval> | undefined
        let closed = false

        request.signal.addEventListener('abort', () => abort.abort())

        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (text: string) => {
              if (closed) {
                return
              }
              try {
                controller.enqueue(encoder.encode(text))
              } catch {
                closed = true
              }
            }

            timer = setInterval(() => send(': ping\n\n'), 15_000)

            try {
              for await (const frame of liveFrames(abort.signal)) {
                send(`data: ${JSON.stringify(frame)}\n\n`)
              }
            } catch {
              // Upstream stream ended or failed; EventSource reconnects on its own.
            }

            if (!closed) {
              closed = true
              clearInterval(timer)
              controller.close()
            }
          },
          cancel() {
            closed = true
            clearInterval(timer)
            abort.abort()
          },
        })

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
          },
        })
      },
    },
  },
})
