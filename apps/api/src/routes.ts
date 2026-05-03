import type { FastifyInstance } from 'fastify'
import type { CMSClient } from '@cms/client'

export async function registerRoutes(
  server: FastifyInstance,
  cms: CMSClient,
) {
  server.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    timezone: 'Europe/Zurich',
  }))

  server.get('/docs', async () => ({
    version: '1.0',
    endpoints: {
      'GET /pages': 'Liste aller Seiten',
      'GET /pages/:slug': 'Eine Seite per Slug',
      'GET /posts?limit=': 'Liste aller Blog-Posts',
      'GET /posts/:slug': 'Ein Post per Slug',
      'GET /posts/tag/:tag': 'Posts mit Tag',
      'GET /settings': 'Website-Einstellungen',
    },
    auth: 'Header: x-api-key: YOUR_KEY',
  }))

  server.get('/pages', async () => cms.pages.all())
  server.get<{ Params: { slug: string } }>('/pages/:slug', async (req) =>
    cms.pages.bySlug(req.params.slug),
  )

  server.get<{ Querystring: { limit?: string } }>('/posts', async (req) =>
    cms.posts.all(req.query.limit ? Number(req.query.limit) : 100),
  )
  server.get<{ Params: { slug: string } }>('/posts/:slug', async (req) =>
    cms.posts.bySlug(req.params.slug),
  )
  server.get<{ Params: { tag: string } }>('/posts/tag/:tag', async (req) =>
    cms.posts.byTag(req.params.tag),
  )

  server.get('/settings', async () => cms.settings())
}
