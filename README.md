# Hotel Management – Front End

React 19 + TypeScript + Tailwind 4 front end for the hotel management back end (`D:\hotel back-end`).
One app for **staff** (management portal) and **guests** (temporary guest portal), built on the reusable
component library this repo started from.

## Run

```bash
npm install
cp .env.example .env          # API / socket URLs
npm run dev                   # against the back end on http://localhost:3000
npm run dev:stub              # no back end needed: dummy data (stub services)
```

Stub mode logins: `admin@hotel.local / Admin@12345`, `manager@hotel.local / Manager@123`,
`staff@hotel.local / Staff@1234`, `guest@hotel.local / Guest@1234` (activation code `123456`).

## Scripts

| Script | What |
| :-- | :-- |
| `npm run build` | typecheck + production bundle |
| `npm run lint` | ESLint |
| `npm test` | unit tests (real services against a fake transport, stub business rules) |
| `npm run test:smoke` | real services against a running back end (creates and deletes its own data) |

## Features

- **Staff**: dashboard with live totals, room service (live), chats (live), branches, rooms, reservations (new or
  existing client, room assignment, guest invitations), clients, activities & bookings, restaurants, menus,
  orders, attractions, dynamic forms & submissions, buffet announcements, users (admin).
- **Guests**: account activation from the emailed link, room service with live status, chats, restaurants &
  menus, attractions, feedback forms.

## Architecture

Every request goes through `ISendRequest` (resolved from the DI container in `src/DI.ts`). Each feature has an
interface (`src/Logic/interfaces`), a stub with in-memory dummy data (`src/Logic/stubs`) and a real service
(`src/Logic/services`); `VITE_USE_STUBS` picks one. Live events come over Socket.IO behind `ISocketClient`.
See [AGENTS.md](AGENTS.md) for the full manual and [claude_plan.md](claude_plan.md) for the build plan.
