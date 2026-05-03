# CMS SaaS

Headless CMS Plattform basierend auf [Sanity](https://www.sanity.io/). Selbst-gehostet auf Infomaniak, API-first, mehrmandantenfähig durch Sanity Datasets. Sprache: `de-CH`. Timezone: `Europe/Zurich`.

## Architektur

```
Sanity Cloud (EU/Frankfurt)
        │
        ├── apps/studio        Sanity Studio (wscms.walia-solutions.ch)
        └── apps/api           Fastify API-Wrapper (wscms-api.walia-solutions.ch)
                │
                └── consumed by → Websites via @cms/client
```

## Monorepo

```
apps/
  studio/                Sanity Studio (Editor-UI für Kunden)
  api/                   Fastify API-Wrapper mit API-Key Auth + Rate Limit
packages/
  schemas/               @cms/schemas — Sanity Document Types
  client/                @cms/client  — Reusable SDK für Websites
  types/                 @cms/types   — TypeScript Interfaces
docs/
  API.md                 API Endpoints
  INTEGRATION.md         Wie Websites verbinden
  INFOMANIAK_DEPLOY.md   Deployment Anleitung
  KUNDEN_ANLEITUNG.md    Anleitung für Editor:innen (Kunden)
```

## Quick Start

### 1. Sanity Project anlegen

1. Auf [sanity.io](https://www.sanity.io/) registrieren
2. **Create Project**:
   - Name: z.B. `CMS SaaS`
   - Dataset: `production`
   - Region: **EU (Frankfurt)** ← wichtig
   - Template: **Clean project**
3. Project ID notieren

### 2. Repo einrichten

```bash
pnpm install
cp apps/studio/.env.local.example apps/studio/.env.local
cp apps/api/.env.example apps/api/.env
# in beiden Dateien SANITY_*PROJECT_ID auf eure Project ID setzen
```

### 3. Lokal entwickeln

```bash
pnpm dev
# Studio:  http://localhost:3333
# API:     http://localhost:3001
```

### 4. CORS in Sanity konfigurieren

[manage.sanity.io](https://www.sanity.io/manage) → Project → API → CORS Origins:

| Origin | Credentials |
| --- | --- |
| `http://localhost:3333` | ✅ |
| `http://localhost:3001` | ❌ |
| `https://wscms.walia-solutions.ch` | ✅ |
| `https://wscms-api.walia-solutions.ch` | ❌ |

### 5. Deployen

Siehe [`docs/INFOMANIAK_DEPLOY.md`](./docs/INFOMANIAK_DEPLOY.md).

## Skripte

| Befehl | Beschreibung |
| --- | --- |
| `pnpm dev` | Studio + API parallel im Watch-Mode |
| `pnpm build` | Alle Pakete bauen |
| `pnpm type-check` | TypeScript prüfen |
| `pnpm --filter @cms/studio dev` | Nur Studio |
| `pnpm --filter @cms/api dev` | Nur API |
| `pnpm --filter @cms/studio deploy` | Studio auf Sanity-Hosting |

## Prinzipien

- **SSOT**: Alle Schemas in `packages/schemas`. Studio und API nutzen denselben Code.
- **DRY**: Shared Packages für Types und Client.
- **Future-Proof**: Keine Annahme über zukünftige Websites. Multi-Dataset-fähig.
- **API-First**: Alles über REST/GROQ erreichbar, dokumentiert in `docs/API.md`.

## Kosten

| | / Monat |
| --- | --- |
| Sanity Free Plan | CHF 0 |
| Infomaniak (existiert) | unverändert |
| **Total zusätzlich** | **CHF 0** |

## Lizenz

Proprietär. Alle Rechte vorbehalten.
