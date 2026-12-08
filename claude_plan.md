# Claude Plan — Hotel Management Front End

Front end for `D:\hotel back-end` (Express + Prisma, JWT, Socket.IO), built on this repo's reusable
components. The plan is written before any code. Each phase below ends in **one commit** (a few
phases may be split in two if they get large).

---

## 1. Ground rules (from the request)

1. **Every HTTP call goes through `ISendRequest` resolved from DI.** No component, hook or service
   touches axios directly. The only axios import stays in `Logic/services/Axios.ts`.
2. **Every feature's business logic = interface + stub + real service:**
   - `src/Logic/interfaces/I<Feature>Service.ts`: the contract
   - `src/Logic/stubs/<Feature>StubService.ts`: no network. Returns in-memory dummy data (and keeps
     create/update/delete in memory) so the whole UI runs and can be tested without the back end
   - `src/Logic/services/<Feature>Service.ts`: the real one. Injects `ISendRequest` and calls the API
   - `src/DI.ts` registers one of the two per token, chosen by `VITE_USE_STUBS` (`true` = stubs)
3. **Reuse existing components first** (`CommonInputField`, `CommonButton`, `DropDownMenu`,
   `SearchBar`, `CommonDialouge`, `DataTable`, `PaginationHandler`, `SideMenu`, `NavBar`, containers,
   spinners, `CommonSuccessScreen`, `LoginForm`). Only create new components when nothing fits, and
   make new ones generic (props-driven, no feature logic inside).
4. Follow AGENTS.md: text → `src/string.ts` (en + ar), colors → `src/color.ts` (full literal Tailwind
   classes), `motion/react`, `react-router`, strict TS, `npm run build` + `npm run lint` clean before
   every commit.
5. Commits: one per meaningful slice/feature, grouped. No micro-commits.

---

## 2. Back-end contract (summary)

- Base URL `http://localhost:3000/api` (front end reads `VITE_API_URL`).
- Success: `{ success: true, data, meta? }`. Lists: `meta: { page, limit, total, totalPages }`, query
  `page`, `limit (≤100)`. Errors: `{ success: false, message, details? }`.
- Auth: `POST /auth/login|refresh|logout`, `GET /auth/me`. Bearer access token (15 min) + rotating
  refresh token (7 d). Roles: `ADMIN`, `MANAGER`, `STAFF`, `CLIENT` (guest).
- Resources: branches, rooms, reservations, clients, client-access (invite / activate), users,
  activities, activity-reservations, attractions, restaurants, menu-items, orders, forms,
  form-submissions, client-forms, room-service, chats, announcements.
- Socket.IO on the same host (`/socket.io`, `auth: { token }`): `room_service:requested|resolved`,
  `chat:started|message`, `buffet:open`, `system:session_expired|force_disconnect`.
- Uses `PATCH` for updates, so `ISendRequest` gets `"PATCH"` added to its method union.

---

## 3. Architecture additions

| Piece | Location | Purpose |
| :-- | :-- | :-- |
| Env config | `src/Logic/config.ts` | `API_URL`, `SOCKET_URL`, `USE_STUBS` from `import.meta.env` |
| API types | `src/Models/Api.ts` | `ApiResponse<T>`, `Paginated<T>`, `ListQuery`, `ApiError` |
| Domain models | `src/Models/<Domain>.ts` | TS types mirroring the Prisma models / responses |
| Token storage | `src/Logic/services/tokenStorage.ts` | access/refresh tokens in localStorage |
| Axios (real ISendRequest) | `src/Logic/services/Axios.ts` | base URL, `Authorization` header, one silent refresh + retry on 401, normalised `ApiError` |
| Query helper | `src/Logic/services/query.ts` | builds `?page=&limit=&...` skipping empty values |
| Stub helpers | `src/Logic/stubs/stubUtils.ts` | fake latency, uuid, in-memory paginate/filter |
| Socket | `ISocketClient` + `SocketClient` (socket.io-client) + `SocketStubClient` | live events only. Actions still go through REST/`ISendRequest` |
| Redux | `auth-slice` (user, status), `notification-slice` (toasts) | |
| Hooks | `usePaginatedList`, `useServices` | list fetching with pagination/filters/reload. Typed DI access |
| Router | `src/routes/` | `RequireAuth` (role guard), staff + guest route trees |

DI tokens (all chosen stub/real by env): `ISendRequest` (always real), `IAuthService`,
`IUserService`, `IClientAccessService`, `IBranchService`, `IRoomService`, `IReservationService`,
`IClientService`, `IActivityService`, `IActivityReservationService`, `IAttractionService`,
`IRestaurantService`, `IMenuItemService`, `IOrderService`, `IFormService`, `IClientFormService`,
`IRoomServiceService`, `IChatService`, `IAnnouncementService`, `ISocketClient`.

The `TestRequest` / `ITestingRequests` json-server demo gets replaced by the real services.

---

## 4. Reusable component work

Upgrades to existing components (fixing the known issues in AGENTS.md §8):
- **DataTable**: becomes controlled. `loading`, `error`, `pagination` + `dispatch` (optional),
  `columns` with an optional custom `render`, `onRowClick`, `rowKey`, an optional actions column. It
  no longer owns fake state.
- **CommonDialouge**: `title`, `children`, `footer` props, scrollable body.
- **CommonInputField**: `number` emits numbers, `check` uses its `label`, `datetime` option.
- **SearchBar**: unique `id` prop, uses `minimumSearchLength` consistently.
- **LoginForm**: `onSubmit(email, password)`, `loading`, `error` props.

New generic components (only where nothing exists):
- `NotificationBox`: toast rendered inside the existing `NotificationContainer` (success/error/info)
- `ConfirmDialog`: built on `CommonDialouge` + `CommonButton` (delete confirmations)
- `PageHeader`: title + action buttons row used by every page
- `FilterBar`: a row wrapper for filter inputs (layout only)
- `StatusBadge`: small colored pill (PENDING / RESOLVED, available / occupied, roles)
- `EntityFormDialog`: dialog with a form body + Save/Cancel, saving state and error message. Reused by
  every create/edit form

---

## 5. Screens

**Staff portal** (`ADMIN`/`MANAGER`/`STAFF`; create/delete buttons hidden by role where the API restricts them):
Dashboard (counts + pending room service) · Branches · Rooms · Reservations (create with existing
or new client, assign room, send guest invitation) · Clients · Activities · Activity bookings ·
Restaurants + menu items · Orders · Attractions · Forms (builder + submissions) · Room service
(live) · Chats (live) · Buffet announcement · Users (ADMIN: register, find, activate/deactivate).

**Guest portal** (`CLIENT`): Activate account (`/activate?invite=&otp=`) · Home · Room service
(request + live status) · Chats (live) · Guest forms (PR / staff review / branch review) ·
Attractions · Restaurants & menus.

**Shared**: Login, logout, session restore via `/auth/me`, toasts on errors/success.

---

## 6. Phases & commits

| # | Commit | Contents |
| :-- | :-- | :-- |
| 0 | `docs: add claude_plan.md` | this file |
| 1 | Core infrastructure | env config, API/domain models, `ISendRequest` + PATCH, real Axios with auth/refresh/errors, token storage, query + stub utils, DI stub/real switch, remove json-server demo service |
| 2 | Reusable component upgrades | DataTable / Dialog / InputField / SearchBar / LoginForm upgrades, new generic components, notification slice, `usePaginatedList` |
| 3 | Auth, routing & app shell | `IAuthService`/`IUserService`/`IClientAccessService` (+stubs), auth slice, login, guest activation, `RequireAuth`, role-based menus, navbar user/logout, users admin page |
| 4 | Management portal: branches & rooms | services + stubs + pages |
| 5 | Management portal: reservations & clients | services + stubs + pages, guest invitation |
| 6 | Activities & activity bookings | services + stubs + pages |
| 7 | Restaurants, menu items, orders & attractions | staff CRUD + guest browse pages |
| 8 | Dynamic forms & guest forms | form builder, submissions viewer, guest form filling |
| 9 | Real-time: socket, room service, chat, buffet | `ISocketClient` (+stub), live staff/guest screens, dashboard |
| 10 | Tests & docs | vitest: real services against a fake `ISendRequest` (URLs, bodies, envelopes) + stub behaviour; update AGENTS.md/README with the new architecture |

Verification for each phase: `npm run build`, `npm run lint`, and running the app in stub mode. At
the end, a smoke test of the real services against the running back end (login with the seeded admin).

---

## 7. Assumptions

- One front-end app serves both staff and guests. The landing route depends on the role.
- No user-list endpoint exists, so the Users page offers register + lookup by id + activate/deactivate.
- The UI stays in English for now (`.en`). The Arabic values are filled in `string.ts` for later RTL work.
- New dependencies: `socket.io-client` (live events) and `vitest` (tests).

---

## 8. Status (2026-12-08)

All phases are done, each in its own commit (`git log`). Verified with `npm run build`, `npm run lint`
(clean), `npm test` (15 unit tests), screenshots of every screen in stub mode, and `npm run test:smoke`
(6 end-to-end checks of the real services against the running back end: login, silent token refresh,
portal flow, server-side pricing, forms, buffet announcement, socket handshake).

Deviations from the plan:
- `CommonDialouge` became a fixed modal (no grid placement), which simplified every page.
- Extra reusable pieces: `IconButton`, `InfoCard`, `QuantitySelector`, `DynamicForm`, `AnswerList`, `ChatThread`,
  generic `ICrudService` / `CrudService` / `StubCrud`.
- Guest home is `/guest/home` so side-menu highlighting stays exact.
