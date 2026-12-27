# Sensa Server

Sensa is a personal wellness and learning tracker organized around four pillars: health, fitness, nutrition, and learning.

Team:
- Olzhas (`@iuve1n`)
- Amirlan (`@bratan-dev`)

## Setup and run

Requires Node.js v22+ (tested on `v22.23.3`).

```bash
cd server
npm ci
npm run dev
```

`npm run dev` starts the server with `node --watch src/server.js`. Use `npm start` to run it without watching.

The server reads `PORT` from the environment and defaults to `3000` (`http://localhost:3000`). It serves both the API and the `client/` frontend from the same port.

## Endpoints

Base path: `/api/entries`

| Method | Path | Request body | Success | Errors |
| --- | --- | --- | --- | --- |
| `GET` | `/api/entries` | None. Optional query params: `pillar`, `category`, `search`, `limit` | `200 OK` | `500` |
| `GET` | `/api/entries/:id` | None | `200 OK` | `400`, `404`, `500` |
| `POST` | `/api/entries` | JSON: `pillar`, `category`, `title`, `value` (> 0), `unit`; optional `rating` (1-5), `note`, `loggedAt` | `201 Created` | `400`, `500` |
| `PATCH` | `/api/entries/:id` | JSON with at least one updatable field | `200 OK` | `400`, `404`, `500` |
| `DELETE` | `/api/entries/:id` | None | `204 No Content` | `400`, `404`, `500` |

Allowed `pillar` values: `health`, `fitness`, `nutrition`, `learning`.

Unknown routes return `404` with `{ "error": "Route not found" }`.

## Folder structure

```text
server/
  src/              # Express app setup and server startup (app.js, server.js)
    routes/         # URL routes connected to controllers
    controllers/    # Request handling, validation, and HTTP responses
    models/         # In-memory entries array and data helper functions
    middleware/     # Request logger, ID validator, and error handlers
  package.json
  package-lock.json
  README.md
```

## Example request

```bash
curl "http://localhost:3000/api/entries?pillar=health"
```

Response (`200 OK`):

```json
[
  {
    "id": 1,
    "pillar": "health",
    "category": "hydration",
    "title": "Morning water",
    "value": 500,
    "unit": "ml",
    "rating": 4,
    "note": "Right after waking up",
    "loggedAt": "2026-12-27T08:15:00Z"
  }
]
```
