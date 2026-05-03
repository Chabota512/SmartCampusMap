# CBU Navigator — SmartCampusMap

A full-stack campus navigation app for Copperbelt University (CBU). Students can find rooms, discover businesses, register for events, and get turn-by-turn directions on an interactive Mapbox map.

## Architecture

**Monorepo** (pnpm workspaces):
- `artifacts/smart-campus-map` — React + Vite frontend (previewPath: `/`)
- `artifacts/api-server` — Express 5 backend (previewPath: `/api`)
- `lib/db` — PostgreSQL + Drizzle ORM schema + types

## Key Tech

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite 7, TanStack Query, Tailwind CSS v4, shadcn/ui, Framer Motion |
| Maps | Mapbox GL JS (`VITE_MAPBOX_TOKEN` env var required) |
| Backend | Express 5, Passport.js (local strategy), express-session |
| Auth | bcryptjs + passport-local + connect-pg-simple session store |
| Database | PostgreSQL (Drizzle ORM, no drizzle-zod — manual Zod schemas) |

## Pages

| Page | Route (state-based) |
|---|---|
| Landing | `landing` |
| Dashboard | `dashboard` |
| Rooms | `rooms` |
| Businesses | `businesses` |
| Events | `events` |
| Map | `map` |
| Profile | `profile` |
| Settings | `settings` |
| Admin Panel | `admin` |
| My Business | `myBusiness` |
| My Events | `myEvents` |
| Business Setup | `businessSetup` |
| Notifications | `notifications` |
| History | `history` |

Navigation is entirely **state-based** (no URL routing) via `App.tsx`'s `currentPage` state.

## User Roles

- `user` — standard student/user
- `business_owner` — can register and manage a business
- `event_organizer` — can create and manage events
- `admin` — full access, approves businesses/events, manages all content

## API Routes (prefixed `/api`)

| Method | Path | Auth |
|---|---|---|
| POST | `/auth/signup` | public |
| POST | `/auth/login` | public |
| POST | `/auth/logout` | user |
| GET | `/auth/user` | user |
| PATCH | `/auth/user` | user |
| GET | `/rooms` | public |
| POST | `/rooms` | user |
| PUT | `/rooms/:id` | user/admin |
| DELETE | `/rooms/:id` | admin |
| POST | `/rooms/:id/ratings` | user |
| GET | `/businesses` | public |
| GET | `/my-business` | user |
| POST | `/businesses` | user |
| PUT | `/businesses/:id` | owner/admin |
| PATCH | `/businesses/:id/approve` | admin |
| PATCH | `/businesses/:id/reject` | admin |
| GET | `/events` | public |
| GET | `/my-events` | user |
| POST | `/events` | user |
| PUT | `/events/:id` | owner/admin |
| PATCH | `/events/:id/approve` | admin |
| POST | `/events/:id/register` | user |
| GET | `/locations` | public |
| POST | `/locations` | user |
| GET | `/favorites/rooms` | user |
| POST | `/favorites/rooms/:roomId` | user |
| GET | `/history` | user |
| POST | `/history` | user |

## Environment Variables

| Variable | Description |
|---|---|
| `NEON_DATABASE_URL` | Neon PostgreSQL connection string (user-provided, stored as secret) |
| `SESSION_SECRET` | Express session secret |
| `VITE_MAPBOX_TOKEN` | Mapbox GL JS public token (optional but required for maps) |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | GitHub PAT for pushing to Chabota512/SmartCamousMap (stored as secret) |

## GitHub Sync

Repo: `https://github.com/Chabota512/SmartCamousMap`
Token secret: `GITHUB_PERSONAL_ACCESS_TOKEN`

Push command (run after each update):
```bash
git push "https://x-access-token:${GITHUB_PERSONAL_ACCESS_TOKEN}@github.com/Chabota512/SmartCamousMap.git" main:main
```

NOTE: `git fetch`, `git remote add`, and `.git/config` edits are blocked in the agent sandbox.
Only `git push` (without force flags) is permitted. The one-time initial force push must be
done manually from the Replit Shell tab:
```bash
git push --force "https://${GITHUB_PERSONAL_ACCESS_TOKEN}@github.com/Chabota512/SmartCamousMap.git" main:main
```

## DB Schema Notes

- Uses manual Zod schemas (no drizzle-zod) to avoid Zod v3/v4 version conflicts
- Tables: users, rooms, businesses, products, businessGallery, events, locations, roomRatings, favoriteRooms, favoriteBusinesses, favoriteEvents, eventAttendees, visitedItems, sessions
- Run `pnpm --filter @workspace/db run push` to apply schema changes

## Frontend Notes

- Types live at `artifacts/smart-campus-map/src/types/schema.ts` (not shared with backend)
- `CampusMap` gracefully degrades when `VITE_MAPBOX_TOKEN` is missing
- Dark mode is toggled via `ThemeToggle` and stored in localStorage
- Colors: primary = green (`hsl(158 64% 35%)`), secondary = amber (`hsl(48 89% 50%)`)
