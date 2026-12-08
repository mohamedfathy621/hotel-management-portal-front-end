# AGENTS.md — Hotel Front End Manual

> Source of truth for AI agents. Read this instead of re-reading `src/`; open a file only to edit it.
> `docs/` is older and partly outdated. `claude_plan.md` records how the app was built.

React + Tailwind front end for the **hotel back end** (`D:\hotel back-end`, Express + Prisma, JWT, Socket.IO).
One app serves **staff** (`ADMIN` / `MANAGER` / `STAFF`) and **guests** (`CLIENT`, temporary accounts).

---

## 0. Commands & environment

| Task | Command |
| :-- | :-- |
| Dev against the API | `npm run dev` (needs the back end on :3000) |
| Dev on dummy data | `npm run dev:stub` (loads `.env.stub` → `VITE_USE_STUBS=true`) |
| Build (typecheck + bundle) | `npm run build` |
| Lint | `npm run lint` (must be 0 errors / 0 warnings) |
| Unit tests | `npm test` (vitest; real services vs a fake transport + stub rules) |
| Smoke test vs running API | `npm run test:smoke` (real services, creates + deletes its own data; `SMOKE_EMAIL` / `SMOKE_PASSWORD`, default the seeded admin) |

Env (`.env.example`): `VITE_API_URL` (default `http://localhost:3000/api`), `VITE_SOCKET_URL` (default
`http://localhost:3000`), `VITE_USE_STUBS` (`true` = every service is its stub). Read via `src/Logic/config.ts`.

Demo logins (stub mode): `admin@hotel.local / Admin@12345`, `manager@hotel.local / Manager@123`,
`staff@hotel.local / Staff@1234`, `guest@hotel.local / Guest@1234`. Stub activation code: `123456`.
Real back end: seeded admin `admin@hotel.local / Admin@12345` (`npm run db:seed` there).

---

## 1. Hard rules

1. **All HTTP goes through `ISendRequest` resolved from DI.** Only `Logic/services/Axios.ts` imports axios.
   Components never call the transport; they call a feature service.
2. **Every feature = interface + stub + real service**:
   `Logic/interfaces/I<X>Service.ts` → `Logic/stubs/<X>StubService.ts` (no network, in-memory, enforces the
   back-end rules) → `Logic/services/<X>Service.ts` (injects `ISendRequest`) → registered in `src/DI.ts` with
   `stubOrReal<I<X>Service>(<X>StubService, <X>Service)`.
3. **Reuse components first** (§5). New components must be generic (props-driven, no service calls inside).
4. No hard-coded UI text: add `key|English|Arabic` to `src/string.ts`, render `strings.key.en`.
5. No hard-coded colors: add a token group to `src/color.ts`. Values must be **complete literal Tailwind
   classes** (`"bg-[#1E104E]"`), never built with `${}`.
6. Imports: `motion/react` (never `framer-motion`), `react-router` (never `react-router-dom`).
7. TS is strict (TS 6 default). ESLint (react-hooks v7) forbids: sync `setState` in an effect body, impure
   calls like `Date.now()` during render, non-component exports from component files (put helpers in `.ts`).
   Unused params/vars allowed only with a `_` prefix.
8. Service methods are plain class methods: pass them as lambdas (`(q) => branchService.list(q)`).
9. Resolve services once at module level in pages: `const branchService = appinjector.resolve("IBranchService");`
10. Commit per feature/slice, grouped (see git log for style). Keep `build`, `lint`, `test` green.

---

## 2. File map

```
src/
  main.tsx                 StrictMode > BrowserRouter > redux Provider > App
  App.tsx                  session restore (/auth/me), session-expired logout, <AppRoutes/>, toasts, <LiveConnection/>
  DI.ts                    typed-inject container: ISendRequest + every feature service + ISocketClient
  string.ts / color.ts     i18n dictionary / color-class tokens
  store.ts, hooks.ts       redux: auth, notification, display(unused legacy) · useAppDispatch/useAppSelector
  routes/                  app-routes.tsx (all routes), navigation.ts (side menus, homeForRole), require-auth.tsx
  containers/              Main/Content/Notification containers, portal-layout (shell), notifications-host, live-connection
  common-components/       reusable UI (§5)
  data-displays/           DataTable, PaginationHandler, AnswerList
  side-menu/, nav-bar/     SideMenu (+ options), NavBar
  pages/auth|staff|guest|shared/   one file per screen (§6)
  interface-slices/        auth-slice, notification-slice, display-slice
  Logic/
    config.ts              env
    format.ts              formatDate/DateTime/Money, roleLabel, roomTypeLabel/Options, nightsBetween,
                           toDateInput (Date→YYYY-MM-DD), fromIso, summarizeOrderItems, formatAnswer
    interfaces/            ISendRequests, ICrudService, ISocketClient, I<Feature>Service
    services/              Axios, apiHelpers (createApi), CrudService, serviceFactory (stubOrReal), query (buildQuery),
                           tokenStorage, sessionEvents, paginationHelper (usePagination), SocketClient, <Feature>Service
    stubs/                 stubUtils, stubDb (seed + STUB_IDS), stubSession, stubRelations, StubCrud, stubBus,
                           stubForms, SocketStubClient, <Feature>StubService
    hooks/                 §4
  Models/                  Api, Auth, Portal, Activities, Dining, Forms, Live, CommonModels, BaseModel
  test/                    setup.ts (localStorage shim, zero stub latency), fakeSendRequest.ts, api.smoke.ts
```

---

## 3. Data layer

**Back-end envelope**: `{ success, data, meta? }`; lists `meta: { page, limit(≤100), total, totalPages }`;
errors `{ success:false, message, details? }`. Dates are ISO strings. Money: rooms/orders `number`,
activities/menu items decimal **strings** (`"150.00"`).

- `ISendRequest.sendRestAPIRequest<T>(method: GET|POST|PUT|PATCH|DELETE, url, body?) → { status, data }`,
  `url` relative to `API_URL`. Real `Axios`: bearer token from `tokenStorage`, on 401 one shared refresh
  (`POST /auth/refresh`, rotates tokens) + retry; refresh failure → `sessionEvents.emitExpired()` (App logs out).
  Throws `ApiError(status, message, details)` (`Models/Api`); `errorMessage(e)` makes it readable.
- `createApi(sendRequest)` → `get / list (→ Paginated<T> = {items, meta}) / post / patch / delete`, unwraps envelopes.
- `ICrudService<T, Create, Update, Query>`: `list, getById, create, update, remove`. `CrudService` (real, takes a
  base path) and `StubCrud` (stub, options: `collection, filter, sort, build, apply, beforeRemove, expand`).
- Stubs share `stubDb` (seeded, fixed `STUB_IDS`), act as `currentStubUser()` (from the stored fake token),
  throw `ApiError` like the API (`notFound/conflict/badRequest/findOr404`), and publish live events on `stubBus`.

### DI tokens (all stub/real by env unless noted)

| Token | Methods / notes |
| :-- | :-- |
| `ISendRequest` | always real `Axios` |
| `IAuthService` | `login, logout, me, hasSession, storeSession` (persists tokens) |
| `IUserService` | `register, getById, activate, deactivate` (no list endpoint exists) |
| `IClientAccessService` | `sendInvitation(reservationId)`, `activate({inviteId, otp, password})` → session |
| `IBranchService` | CRUD + `search`; delete 409 while rooms/reservations/restaurants |
| `IRoomService` | CRUD (`branchId, type, available`) + `free(id)` |
| `IReservationService` | list(`branchId, clientId`), get, create (`clientId` **or** `client{name,phone,email}`, `roomId`/`roomNumber`, `branchId`, `discount`), update (`roomId:null`, `discount:null`), remove → `{clientDeleted}` |
| `IClientService` | list(`search`), getById (+reservations), update |
| `IActivityService` / `IActivityReservationService` | CRUD; booking price defaults to price × persons; filters `activityId, clientId, from, to` |
| `IRestaurantService` / `IMenuItemService` / `IOrderService` / `IAttractionService` | CRUD; restaurant getById includes `items`; orders `items` = ids repeated per unit, `itemDetails` in responses |
| `IFormService` | CRUD + `submit(formId, {targetId, answers})`, `listSubmissions({targetId, formId})`, `getSubmission`, `removeSubmission` |
| `IClientFormService` | `overview()` (forms; guests also reservations + submissions), `submit(key, {reservationId?, answers})` |
| `IRoomServiceService` | `request(message)` (guest), `list({status, clientId})`, `resolve(id, note?)` |
| `IChatService` | `start({clientIds, message?})`, `listConversations`, `listMessages(id)` (newest first), `send(id, body)` |
| `IAnnouncementService` | `buffetOpen({branchId?, message?})` |
| `ISocketClient` | live events only: `connect, disconnect, on(event, fn) → off, onConnectError`. Events: `room_service:requested/resolved`, `chat:started/message`, `buffet:open`, `system:session_expired` (refresh + reconnect), `system:force_disconnect` (logout) |

---

## 4. Hooks (`src/Logic/hooks/`)

| Hook | Use |
| :-- | :-- |
| `usePaginatedList(fetcher, filters, pageSize=10)` | `{items, loading, error, reload, pagination, dispatch}`; filters compared by value, reset to page 1 |
| `useAsyncData(loader, key)` | one-off loads keyed by a string: `{data, setData, loading, error, reload}` |
| `useAsyncAction()` | `run(fn, {success?, toastError?})` → result or `undefined`; `running`, `error`, `reset` |
| `useFormState(initial)` | `{form, field(key) /* Dispatch<SetStateAction> for inputs */, setForm, reset}` |
| `useCrudDialogs<T>(onOpenForm)` | `formOpen, editing (null=create), openCreate, openEdit, closeForm, deleting, askDelete, cancelDelete` |
| `useRole()` | `role, is(...), canManage (ADMIN/MANAGER), isAdmin, isGuest` |
| `useSocketEvent(event, handler)` | subscribe while mounted |
| `useOptions.ts` | `useBranchOptions, useRoomOptions(branchId, availableOnly, keepRoomId), useActivityOptions, useRestaurantOptions, useRestaurantMenu(id), optionById, searchClients` |
| `usePagination` (services/paginationHelper) | reducer: `NEXT, PREVIOUS, SET_PAGE, SET_METADATA` |

---

## 5. Components

Existing (upgraded):
- **DataTable\<T>** `{columns: {header, key?, render?, className?}[], data, rowKey, tableLabel?, headerActions?, loading?, error?, noDataFound?, pagination?, dispatch?, onRowClick?}`. Pager shows when `total_pages > 1`.
- **PaginationHandler** `{pagination, dispatch, siblings=2}` (windowed page numbers).
- **CommonDialouge** `{showDialouge, closeDialouge, title?, children?, footer?, sizeType: small|basic|medium|large}`: fixed full-screen modal, body scrolls (no grid placement needed).
- **CommonInputField** types `text | text-box | password | number (emits numbers) | date (+withTime) | check (uses label)`; `locked/unlock`, `icon`, `loading`, `disabled`.
- **DropDownMenu** `{choice, setChoice(option|null), options: {id,name}[], label, id, fullWidth?, disabled?}` (static select; wrap in `relative` div inside dialogs).
- **SearchBar** `type:"Select"` (async lookup → choice) or `"Auto"` (debounced text → `setChoice`, use as list search); `id`, `minimumSearchLength`, `debounceMs`, `placeHolder`.
- **CommonButton** `{type: primary|secondary|dark|light|cancel, size: full|basic, onClick?, htmlType?: button|submit, disabled?}`.
- **LoginForm** `{onSubmit(email, password), loading?, error?, title?, footer?}`.
- **CommonSuccessScreen**, **FullPageSpinner**, **LoadingSpinner** `{size}`, **CommonAnimationWrapper**, **SideMenu** (scrolls), **NavBar**, containers.

New:
- **FormDialog** `{open, title, onClose, onSubmit, children, saving?, error?, submitLabel?, submitType?, submitDisabled?, sizeType?}`: dialog + form + Cancel/Submit. **ConfirmDialog** (delete wording by default).
- **PageHeader** `{title, subtitle?, actions?}` · **FilterBar** (children get `sm:w-60` cells) · **StatusBadge** `{label, tone: success|warning|danger|info|neutral}` · **IconButton** `{icon, label, onClick, tone?, disabled?}` (stops row click) · **InfoCard** `{title, value?, icon?, onClick?, children?}`.
- **NotificationBox** + `NotificationsHost` (redux `pushNotification(type, message)`).
- **QuantitySelector** `{options: {id, name, hint?}[], quantities: Record<id, n>, onChange}`.
- **DynamicForm** `{questions: {id, label, type, options}[], values: Record<questionId, AnswerValue>, onChange}` · **AnswerList** `{answers}`.
- **ChatThread** `{messages: {id, body, mine, author?, at}[], onSend(body) → Promise<boolean>, header?, loading?}`.
- **PortalLayout** `{links}` (shell with `<Outlet/>`, user menu, drawer auto-closes on navigation) · **LiveConnection**.

---

## 6. Routes (`routes/app-routes.tsx`, menus in `routes/navigation.ts`)

Public: `/login`, `/activate?invite=&otp=` (guest activation → `/guest/home`).
Staff (`RequireAuth roles=STAFF_ROLES`): `/dashboard`, `/room-service`, `/chats`, `/branches`, `/rooms?branchId=`,
`/reservations`, `/clients`, `/activities`, `/activities/bookings`, `/restaurants`, `/restaurants/:id` (menu),
`/orders`, `/attractions`, `/forms`, `/forms/submissions?formId=&targetId=`, `/announcements`, `/users` (ADMIN).
Create/delete buttons follow the API: most managed by `useRole().canManage`.
Guest (`roles=["CLIENT"]`): `/guest/home`, `/guest/room-service`, `/guest/chats`, `/guest/restaurants`,
`/guest/attractions`, `/guest/forms`. `/` redirects by role; unknown → 404 page.

---

## 7. Recipes

### Add a CRUD feature `Foo`
1. `Models/<Domain>.ts`: `Foo`, `FooInput`, `FooQuery extends ListQuery`.
2. `Logic/interfaces/IFooService.ts`: `export type IFooService = ICrudService<Foo, FooInput, Partial<FooInput>, FooQuery>;` (or an interface with extra methods).
3. `Logic/services/FooService.ts`: `extends CrudService<...>`, `static inject = ["ISendRequest"] as const`, `super(sendRequest, "/foos")`.
4. `Logic/stubs/stubDb.ts`: add a seeded `foos` collection. `Logic/stubs/FooStubService.ts`: `extends StubCrud` with the back-end's rules.
5. `DI.ts`: `.provideFactory("IFooService", stubOrReal<IFooService>(FooStubService, FooService))`.
6. Page `pages/staff/foos-page.tsx`, copied from `branches-page.tsx` (PageHeader + FilterBar + DataTable +
   FormDialog + ConfirmDialog + `usePaginatedList` / `useFormState` / `useCrudDialogs` / `useAsyncAction`).
7. Route in `app-routes.tsx`, link in `navigation.ts`, strings (`key|en|ar`), tests (real: URL/body via `FakeSendRequest`; stub: rules).

### Listen to a live event
`useSocketEvent("room_service:requested", () => list.reload())`. Global toasts live in `containers/live-connection.tsx`.
For a new event: add it to `SocketEventMap`, emit it from the relevant stub via `stubBus.emit(event, payload, audience)`.

### Call a custom endpoint
Add a method to the feature interface, implement it with `this.api.<verb>()` in the real service and in-memory in the stub.

---

## 8. Known limitations

- UI renders English only (`.en`); Arabic values exist for a future language switch (`dir="rtl"`).
- No user-list endpoint: the Users page keeps users registered or looked up in this session.
- Stub live events reach the same browser tab only (no cross-tab bus).
- `display-slice` is unused legacy; `docs/` predates this app.
