# Sensa

Sensa is a personal wellness and learning ecosystem built around four pillars: **Health**, **Fitness**, **Nutrition**, and **Learning**.

Instead of splitting habits across separate apps, Sensa keeps daily entries in one place and opens each pillar from an interactive four-leaf clover hub:
- **Health** — hydration, medication, sleep, eye care, and recovery
- **Fitness** — workouts and an interactive muscle load map
- **Nutrition** — meals, snacks, caffeine, supplements, and macro overview
- **Learning** — study sessions, reading, deep work, and a weekly trend view

## Quick start

Requires Node.js v22+.

```bash
cd server
npm ci
npm run dev
```

Open `http://localhost:3000` in your browser. The Express 5 server serves both the API (`/api/entries`) and the `client/` frontend from the same port.

## Project structure

```text
sensa/
  client/    # Browser UI (HTML, CSS, JS, 3D clover mascot) calling the API via fetch
  server/    # Express 5 REST API (routes, controllers, models, middleware)
```

For full backend setup, folder details, endpoints, and a `curl` example, see [server/README.md](./server/README.md).

## Team

- Olzhas (`@iuve1n`)
- Amirlan (`@bratan-dev`)
