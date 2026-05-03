# Deployment auf Infomaniak

| Subdomain | Typ | Was läuft hier | Pflicht? |
| --- | --- | --- | --- |
| `wscms.walia-solutions.ch` | Web Hosting (statisch) | Sanity Studio (SPA) | ✅ |
| `wscms-api.walia-solutions.ch` | Node.js Hosting | Fastify API-Wrapper | ⚪️ optional |

**Hinweis:** Der API-Wrapper ist optional. Websites können `@cms/client` direkt gegen Sanity ansprechen — der Wrapper bringt nur eigene API-Keys, Rate Limit und Logging. Falls (noch) nicht benötigt, einfach Schritt 3 überspringen.

## 1. Subdomains anlegen (manuell, ~15 Min)

Im Infomaniak Manager:

1. **Hosting → Domains**
2. Subdomain anlegen:
   - `wscms.walia-solutions.ch` → Document Root: `/sites/wscms.walia-solutions.ch/`
   - `wscms-api.walia-solutions.ch` → **Node.js Hosting** auswählen
3. SSL-Zertifikate (Let's Encrypt, gratis) für beide aktivieren
4. SSH-Zugang aktivieren (für rsync-Deployment)

## 2. Studio deployen (statisch)

### Build

```bash
cd apps/studio
SANITY_STUDIO_PROJECT_ID=<id> SANITY_STUDIO_DATASET=production pnpm build
# Output: apps/studio/dist
```

### `.htaccess` für SPA-Routing

```bash
cat > apps/studio/dist/.htaccess <<'EOF'
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

Header set X-Frame-Options "SAMEORIGIN"
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
EOF
```

### Upload via rsync

```bash
rsync -avz --delete apps/studio/dist/ \
  USER@SERVER:/sites/wscms.walia-solutions.ch/
```

## 3. API deployen (Node.js)

### Build

Im Repo:

```bash
pnpm --filter @cms/api build
# Output: apps/api/dist
```

### Auf den Server

```bash
# Beispiel: rsync inkl. node_modules-Install via Server
ssh USER@SERVER 'mkdir -p /sites/wscms-api.walia-solutions.ch'
rsync -avz --delete \
  apps/api/dist/ \
  apps/api/package.json \
  USER@SERVER:/sites/wscms-api.walia-solutions.ch/

# Auf dem Server:
ssh USER@SERVER
cd /sites/wscms-api.walia-solutions.ch
npm install --omit=dev
```

### `.env` auf dem Server

```bash
# /sites/wscms-api.walia-solutions.ch/.env
PORT=3001
HOST=127.0.0.1
NODE_ENV=production
LOG_LEVEL=info
SANITY_PROJECT_ID=<id>
SANITY_DATASET=production
SANITY_USE_CDN=true
API_KEYS=sk_prod_<random>
CORS_ORIGINS=https://walia-solutions.ch,https://www.walia-solutions.ch
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=1 minute
```

`API_KEYS` generieren:

```bash
node -e "console.log('sk_prod_'+require('crypto').randomBytes(24).toString('hex'))"
```

### Process Management

Infomaniak Node.js Hosting startet via `package.json` `start` Script automatisch — der Manager gibt den Port vor (über `process.env.PORT`).

Falls eigener VM/Server: PM2 verwenden:

```bash
npm install -g pm2
pm2 start dist/index.js --name cms-api
pm2 save
pm2 startup
```

## 4. CORS in Sanity konfigurieren (manuell, ~3 Min)

[manage.sanity.io](https://www.sanity.io/manage) → Project → API → CORS Origins:

| Origin | Credentials |
| --- | --- |
| `https://wscms.walia-solutions.ch` | ✅ |
| `https://wscms-api.walia-solutions.ch` | ❌ |
| `http://localhost:3333` (Dev) | ✅ |
| `http://localhost:3001` (Dev) | ❌ |

## 5. Smoke-Tests

```bash
# Studio
curl -I https://wscms.walia-solutions.ch
# → 200 OK, Content-Type: text/html

# API public
curl https://wscms-api.walia-solutions.ch/health
# → {"status":"ok",...}

# API authenticated
curl -H "x-api-key: sk_prod_xxx" https://wscms-api.walia-solutions.ch/settings
# → {...}

# API ohne Key
curl https://wscms-api.walia-solutions.ch/settings
# → 401
```

## Troubleshooting

| Symptom | Ursache / Fix |
| --- | --- |
| Studio leer | `SANITY_STUDIO_PROJECT_ID` nicht gesetzt beim Build |
| Studio 404 auf Refresh | `.htaccess` fehlt |
| CORS-Fehler im Browser | Origin in Sanity Manager nicht eingetragen |
| API 502 | Node-Prozess crasht — Logs prüfen |
| API 401 trotz Key | Header heißt exakt `x-api-key` (lowercase) |
