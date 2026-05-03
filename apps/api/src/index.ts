import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import helmet from '@fastify/helmet'
import { createCMSClient } from '@cms/client'
import { authMiddleware } from './auth.js'
import { registerRoutes } from './routes.js'

const projectId = process.env.SANITY_PROJECT_ID
if (!projectId) {
  throw new Error('SANITY_PROJECT_ID is missing in env')
}

const server = Fastify({
  logger: {
    level: process.env.LOG_LEVEL ?? 'info',
    transport:
      process.env.NODE_ENV === 'production'
        ? undefined
        : { target: 'pino-pretty', options: { colorize: true } },
  },
  trustProxy: true,
})

await server.register(helmet, { contentSecurityPolicy: false })

const corsOrigins = (process.env.CORS_ORIGINS ?? '*')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

await server.register(cors, {
  origin: corsOrigins.includes('*') ? true : corsOrigins,
  credentials: false,
})

await server.register(rateLimit, {
  max: Number(process.env.RATE_LIMIT_MAX ?? 100),
  timeWindow: process.env.RATE_LIMIT_WINDOW ?? '1 minute',
})

const cms = createCMSClient({
  projectId,
  dataset: process.env.SANITY_DATASET ?? 'production',
  useCdn: (process.env.SANITY_USE_CDN ?? 'true') === 'true',
  token: process.env.SANITY_READ_TOKEN,
})

server.addHook('preHandler', authMiddleware)

await registerRoutes(server, cms)

const port = Number(process.env.PORT ?? 3001)
const host = process.env.HOST ?? '0.0.0.0'

try {
  await server.listen({ port, host })
  server.log.info(`✓ API ready on http://${host}:${port}`)
} catch (err) {
  server.log.error(err)
  process.exit(1)
}
