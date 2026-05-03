import type { PortableTextBlock } from '@portabletext/types'

export interface SanityImage {
  _type: 'image'
  asset: { _ref: string; _type: 'reference' }
  alt?: string
  hotspot?: { x: number; y: number; height: number; width: number }
}

export interface Page {
  _id: string
  title: string
  slug: string
  content?: PortableTextBlock[]
  seoTitle?: string
  seoDescription?: string
  noIndex?: boolean
}

export interface Author {
  _id: string
  name: string
  image?: SanityImage
  bio?: string
}

export interface Post {
  _id: string
  title: string
  slug: string
  publishedAt: string
  excerpt?: string
  mainImage?: SanityImage
  body?: PortableTextBlock[]
  author?: Author
  tags?: string[]
  seoTitle?: string
  seoDescription?: string
}

export interface SiteSettings {
  _id: string
  siteName?: string
  description?: string
  logo?: SanityImage
  favicon?: SanityImage
  socialLinks?: {
    instagram?: string
    linkedin?: string
    twitter?: string
  }
  contactEmail?: string
}
