# Website mit dem CMS verbinden

Diese Anleitung zeigt, wie eine beliebige Website (Next.js, Astro, React SPA, Framer …) sich an das CMS anhängt — über das `@cms/client` Package oder direkt gegen die REST-API.

## Option A: `@cms/client` (empfohlen)

### 1. Package installieren

Innerhalb des Monorepos:

```bash
pnpm add @cms/client @cms/types
```

Externes Projekt: Package per `npm publish` veröffentlichen oder als Git-Dependency referenzieren.

### 2. Client initialisieren

```ts
// lib/cms.ts
import { createCMSClient } from '@cms/client'

export const cms = createCMSClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: 'production',
  useCdn: true,
})
```

### 3. Daten holen

```ts
const posts = await cms.posts.all()
const post = await cms.posts.bySlug('mein-erster-post')
const page = await cms.pages.bySlug('home')
const settings = await cms.settings()
```

## Bilder

```tsx
<img
  src={cms.imageUrl(post.mainImage).width(1200).format('webp').url()}
  alt={post.mainImage?.alt ?? ''}
/>
```

## Datum (de-CH / Europe/Zurich)

```ts
cms.formatDate(post.publishedAt) // "5. März 2026"
cms.formatDate(post.publishedAt, 'short') // "05.03.26"
```

## Custom GROQ

```ts
const recent = await cms.query<Post[]>(
  `*[_type == "post" && publishedAt > $date] | order(publishedAt desc)`,
  { date: '2026-01-01' },
)
```

## Framework-Beispiele

### Next.js (App Router)

```tsx
// app/blog/page.tsx
import { cms } from '@/lib/cms'

export const revalidate = 60

export default async function Blog() {
  const posts = await cms.posts.all()
  return (
    <ul>
      {posts.map((p) => (
        <li key={p._id}>{p.title}</li>
      ))}
    </ul>
  )
}
```

### Astro

```astro
---
import { cms } from '../lib/cms'
const posts = await cms.posts.all()
---
{posts.map((p) => <article>{p.title}</article>)}
```

### React SPA + TanStack Query

```tsx
const { data } = useQuery({
  queryKey: ['posts'],
  queryFn: () => cms.posts.all(),
})
```

### Framer Code Component

```tsx
import { useEffect, useState } from 'react'
import { cms } from './cms'

export default function BlogList() {
  const [posts, setPosts] = useState<any[]>([])
  useEffect(() => {
    cms.posts.all().then(setPosts)
  }, [])
  return <>{posts.map((p) => <div key={p._id}>{p.title}</div>)}</>
}
```

## Option B: Direkter Fetch über den API-Wrapper

Für Sprachen ohne JS-SDK oder serverseitige Aggregatoren:

```bash
curl -H "x-api-key: sk_prod_xxx" \
     https://wscms-api.walia-solutions.ch/posts?limit=10
```

Siehe [`API.md`](./API.md) für alle Endpoints.

## Webhook-basiertes Revalidieren (optional)

Sanity → Project → API → Webhooks:

- URL: `https://deine-website.ch/api/revalidate?secret=xxx`
- Trigger: `On document publish` für `page`, `post`

In Next.js:

```ts
// app/api/revalidate/route.ts
import { revalidatePath } from 'next/cache'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret')
  if (secret !== process.env.REVALIDATE_SECRET) {
    return new Response('Unauthorized', { status: 401 })
  }
  const { _type, slug } = await req.json()
  if (_type === 'post') revalidatePath(`/blog/${slug?.current}`)
  if (_type === 'page') revalidatePath(`/${slug?.current}`)
  return new Response('OK')
}
```

## Aufwand

Pro neue Website: ~10 Min für Integration, danach läuft alles über das CMS.
