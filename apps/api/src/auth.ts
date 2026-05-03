import type { FastifyRequest, FastifyReply } from 'fastify'

const VALID_KEYS = (process.env.API_KEYS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const PUBLIC_PATHS = ['/health', '/docs']

export async function authMiddleware(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  if (PUBLIC_PATHS.some((p) => req.url === p || req.url.startsWith(`${p}?`))) {
    return
  }

  const key = req.headers['x-api-key']
  if (typeof key !== 'string' || !VALID_KEYS.includes(key)) {
    return reply.code(401).send({ error: 'Invalid or missing API key' })
  }
}
