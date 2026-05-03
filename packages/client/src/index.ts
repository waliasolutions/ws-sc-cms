import { createClient as createSanity } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import type { ImageUrlBuilder } from '@sanity/image-url/lib/types/builder'
import type { Page, Post, SiteSettings } from '@cms/types'

export interface CMSClientConfig {
  projectId: string
  dataset?: string
  apiVersion?: string
  useCdn?: boolean
  /** Optional read token for authenticated/preview requests */
  token?: string
  /** Use 'previewDrafts' to read drafts (requires token) */
  perspective?: 'published' | 'previewDrafts' | 'raw'
}

export function createCMSClient(config: CMSClientConfig) {
  const sanity = createSanity({
    projectId: config.projectId,
    dataset: config.dataset ?? 'production',
    apiVersion: config.apiVersion ?? '2024-12-01',
    useCdn: config.useCdn ?? true,
    token: config.token,
    perspective: config.perspective ?? 'published',
  })

  const builder = imageUrlBuilder(sanity)

  /** Wrapper that opts out of @sanity/client's typed-GROQ inference */
  const fetch = <T>(query: string, params: Record<string, unknown> = {}) =>
    sanity.fetch<T>(query as string, params as Record<string, never>)

  const PAGE_PROJECTION = `
    _id, title, "slug": slug.current, content,
    seoTitle, seoDescription, noIndex
  `

  const PAGE_LIST_PROJECTION = `
    _id, title, "slug": slug.current,
    seoTitle, seoDescription, noIndex
  `

  const POST_LIST_PROJECTION = `
    _id, title, "slug": slug.current,
    publishedAt, excerpt, mainImage,
    author->{name, image},
    tags
  `

  const POST_FULL_PROJECTION = `
    _id, title, "slug": slug.current,
    publishedAt, excerpt, mainImage, body, tags,
    author->{name, image, bio},
    seoTitle, seoDescription
  `

  return {
    pages: {
      all: () =>
        fetch<Page[]>(
          `*[_type == "page"] | order(title asc){${PAGE_LIST_PROJECTION}}`,
        ),
      bySlug: (slug: string) =>
        fetch<Page | null>(
          `*[_type == "page" && slug.current == $slug][0]{${PAGE_PROJECTION}}`,
          { slug },
        ),
    },

    posts: {
      all: (limit = 100) =>
        fetch<Post[]>(
          `*[_type == "post"] | order(publishedAt desc)[0...$limit]{${POST_LIST_PROJECTION}}`,
          { limit },
        ),
      bySlug: (slug: string) =>
        fetch<Post | null>(
          `*[_type == "post" && slug.current == $slug][0]{${POST_FULL_PROJECTION}}`,
          { slug },
        ),
      byTag: (tag: string) =>
        fetch<Post[]>(
          `*[_type == "post" && $tag in tags] | order(publishedAt desc){${POST_LIST_PROJECTION}}`,
          { tag },
        ),
    },

    settings: () =>
      fetch<SiteSettings | null>(`*[_type == "siteSettings"][0]`),

    /** Custom GROQ query escape hatch */
    query: <T = unknown>(groq: string, params?: Record<string, unknown>) =>
      fetch<T>(groq, params ?? {}),

    /** Image URL builder — chain .width(), .format(), .url() */
    imageUrl: (source: unknown): ImageUrlBuilder => builder.image(source as never),

    /** Format ISO date in de-CH / Europe/Zurich */
    formatDate: (
      iso: string,
      style: 'short' | 'medium' | 'long' | 'full' = 'long',
    ) =>
      new Intl.DateTimeFormat('de-CH', {
        timeZone: 'Europe/Zurich',
        dateStyle: style,
      }).format(new Date(iso)),

    /** Raw Sanity client for advanced use */
    raw: sanity,
  }
}

export type CMSClient = ReturnType<typeof createCMSClient>

export type { Page, Post, Author, SiteSettings, SanityImage } from '@cms/types'
