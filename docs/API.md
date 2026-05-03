# API Reference

Base URL: `https://wscms-api.walia-solutions.ch` (Production) · `http://localhost:3001` (Dev)

Alle Antworten sind JSON. Datums-Felder sind ISO 8601 (UTC). Anzeige in `Europe/Zurich` ist Aufgabe des Clients (nutze `@cms/client`'s `formatDate`).

## Authentifizierung

Alle Endpoints außer `/health` und `/docs` benötigen einen API-Key:

```
x-api-key: sk_prod_xxxxxxxxxxxxxxxxxxxxxxxx
```

Keys werden in der `API_KEYS` env-Variable als kommaseparierte Liste konfiguriert. Rotation = Key in der Liste hinzufügen oder entfernen + Neustart.

## Rate Limit

Standard: **100 Requests pro Minute pro IP**. Bei Überschreitung: `429 Too Many Requests`.

## Endpoints

### `GET /health`

Public. Keine Auth.

```json
{
  "status": "ok",
  "timestamp": "2026-05-03T12:00:00.000Z",
  "timezone": "Europe/Zurich"
}
```

### `GET /docs`

Public. Keine Auth. Liefert eine Endpoint-Übersicht.

### `GET /pages`

Liste aller Seiten.

```json
[
  {
    "_id": "abc",
    "title": "Über uns",
    "slug": "ueber-uns",
    "seoTitle": null,
    "seoDescription": null,
    "noIndex": false
  }
]
```

### `GET /pages/:slug`

Einzelne Seite inkl. `content` (Portable Text). `null` wenn nicht gefunden.

### `GET /posts?limit=20`

Liste der Blog-Posts (neueste zuerst). `limit` optional, Default `100`.

### `GET /posts/:slug`

Einzelner Post inkl. `body` und expandiertem `author`.

### `GET /posts/tag/:tag`

Alle Posts mit dem angegebenen Tag.

### `GET /settings`

Singleton-Dokument `siteSettings` (Site-Name, Logo, Social Links etc.).

## Direkter Sanity-Zugriff

Wer den API-Wrapper nicht braucht, kann direkt gegen Sanity gehen:

```
https://<projectId>.api.sanity.io/v2024-12-01/data/query/production?query=<GROQ>
```

Das `@cms/client` Package macht genau das — empfehlen wir für Websites.

## Fehler-Format

```json
{ "error": "Invalid or missing API key" }
```

| Code | Bedeutung |
| --- | --- |
| `400` | Validierungsfehler |
| `401` | Falscher / fehlender API-Key |
| `404` | Resource existiert nicht |
| `429` | Rate Limit überschritten |
| `500` | Server-Fehler (sollte nicht passieren — Logs prüfen) |
