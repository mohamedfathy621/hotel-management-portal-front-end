# AGENTS.md — Component Library Manual

> Source of truth for AI agents working in this repo. Read this instead of re-reading `src/`.
> Only open a source file when you are about to edit it. The `docs/` folder is older and partly
> outdated (wrong `G:/` paths, missing props). Trust this file over it.

Repo = a **React + Tailwind template / component library** (package name `common-layout-components`),
used as the starting point for new front-end projects (for example a hotel admin dashboard).

---

## 0. Commands

| Task | Command |
| :--- | :--- |
| Dev server | `npm run dev` |
| Build (typecheck + bundle) | `npm run build` (`tsc -b && vite build`) |
| Lint | `npm run lint` (1 known warning in `search-bar.tsx`, 0 errors) |
| Mock API | `npx json-server basic-db.json` → `http://localhost:3000` (`/users`, `/products`) |

---

## 1. Stack & Hard Rules

| Concern | Library | Rule |
| :--- | :--- | :--- |
| Framework | React 19, TypeScript ~6, Vite 8 | Function components only, default export per file |
| Styling | Tailwind 4 (`@tailwindcss/vite`, no config file) | Utility classes only. Colors come from `src/color.ts` (see §3) |
| Animation | `motion` (`motion/react`) | **NEVER** import `framer-motion` |
| Routing | `react-router` 7 | **NEVER** import `react-router-dom` |
| State | `@reduxjs/toolkit` + `react-redux` | Use `useAppDispatch` / `useAppSelector` from `src/hooks.ts` |
| HTTP | `axios`, wrapped behind `ISendRequest` | Never call axios directly in components. Go through a DI service |
| DI | `typed-inject` | Services declare `public static inject = [...] as const` |
| Dates | `react-datepicker` | CSS: `react-datepicker/dist/react-datepicker.css` |
| Icons | Boxicons 2.1.4 (CDN `<link>` in `index.html`) | `className="bx bx-<name>"` / `"bx bxs-<name>"` |
| Font | Poppins (Google Fonts `@import` in `src/index.css`) | Applied by `MainContainer` |

**Always:**
1. No hard-coded UI text in components. Add a key to `src/string.ts` and render `strings.<key>.en` (§3).
2. No hard-coded color classes in components. Add a token to `src/color.ts` and interpolate it (§3).
3. Keep `npm run build` passing (strict TS: no unused vars, no `any`).
4. Provider order in `main.tsx`: `StrictMode > BrowserRouter > Provider(store) > App`. Router-dependent components (`SideMenu*`, `CommonSuccessScreen`) must be inside `BrowserRouter`.

---

## 2. File Map

```
src/
  main.tsx                 entry: providers
  App.tsx                  demo shell (layout + dialog); replace per project
  string.ts                i18n dictionary  { key: { en, ar } }
  color.ts                 Tailwind color-class tokens, grouped per component
  store.ts / hooks.ts      redux store + typed hooks
  DI.ts                    typed-inject container (default export `appinjector`)
  index.css                Poppins import, tailwind import, keyframes
  animations.css           keyframes: borderPulse, dotPulse, spiral (also duplicated in index.css)
  css-spinners.md          notes on CSS spinner ideas
  containers/              MainContainer, ContentContainer, NotificationContainer
  nav-bar/                 NavBar
  side-menu/               SideMenu, SideMenuOptionWrapper, SideMenuOption
  common-components/       Button, InputField, DropDownMenu, SearchBar, Dialouge,
                           AnimationWrapper, SuccessScreen, LoginForm, spinners
  data-displays/           DataTable, PaginationHandler
  interface-slices/        auth-slice, display-slice
  Logic/interfaces/        ISendRequest, ITestingRequests
  Logic/services/          Axios, TestRequest, paginationHelper (usePagination)
  Models/                  CommonModels (CommonNavaigationLink, PaginationMetaData), BaseModel (Dictionary)
public/                    horizontalNoBG.png, horizontalWhite.png, logoVerticalNoBg.png, logoverticalwhite.png
basic-db.json              json-server mock data
```

Note: names keep the original spelling (`Dialouge`, `Navaigation`). Don't "fix" them unless you rename every reference.

---

## 3. Strings & Colors Conventions

### `src/string.ts`
```ts
export const strings = { login: { en: "Login", ar: "دخول" }, ... } satisfies Record<string, LocalizedString>;
export type Language = "en" | "ar";  export type StringKey = keyof typeof strings;
```
- Usage: `import { strings } from "../string";` then `{strings.login.en}`.
- No language switching exists yet. All components read `.en`. To add RTL/i18n later, add a
  `language` field to a redux slice and replace `.en` with `[language]` (also set `dir="rtl"` for `ar`).
- Existing keys: `home, hotel, logo, title, noResultsFound, noDataFound, loginTitle, userName,
  password, login, rememberMe, loadMembersError, previous, next`.

### `src/color.ts`
```ts
export const colors = { button: { primary: "bg-[#1E104E] text-white hover:..." }, ... } as const;
```
- Usage: ``className={`p-4 rounded-xl ${colors.dataTable.container}`}``.
- **CRITICAL:** every value must be a *complete literal Tailwind class*. Tailwind scans source text,
  so `` `bg-[${hex}]` `` silently produces no CSS.
- Brand: primary `#1E104E` (deep indigo), secondary `#450693` (purple), page gradient `#F8FAFC → #EFF6FF`.
- Groups: `spinner, button, dialouge, input, dropDown, successScreen, loginForm, contentContainer,
  dataTable, pagination, navBar, sideMenu`. To re-theme a project, edit this one file.

---

## 4. Components (path → props → behavior → gotchas)

Import paths below are relative to `src/`.

### Layout

**MainContainer**: `containers/Main-Container.tsx`
- Props: `{ children: ReactNode; onClick?: () => void }`. **`onClick` is accepted but ignored.**
- Root flex row (`w-full h-full flex-row`) with Poppins font. Holds the side menu column and ContentContainer.

**ContentContainer**: `containers/content-container.tsx`
- Props: `{ children; dimTheLights: boolean; onClick?: () => void }`
- Page area with the gradient background. `dimTheLights` → `bg-black/50` on mobile only (desktop keeps the gradient).
  Pass `dimTheLights={!hideSideMenu}` and `onClick={() => setHideSideMenu(true)}` so tapping outside closes the drawer.

**NotificationContainer**: `containers/notification-container.tsx`
- Props: `{ children; top?: boolean (default false → bottom-20); right?: boolean (right-5) }`
- `fixed` flex-column stack (gap-4) for toasts. **No notification-box component exists yet.** Children are up to you.

### Navigation

**NavBar**: `nav-bar/nav-bar.tsx`
- Props: `{ hideSideMenu: boolean; setHideSideMenu: Dispatch<SetStateAction<boolean>>; leftSection?; middleSection?; rightSection?: ReactNode }`
- Height `h-17` (68px). Hamburger icon (hidden on `lg`) toggles the menu with `stopPropagation`, so it doesn't trigger ContentContainer's close.
  Sections render in a row after the hamburger. Use `ml-auto` in `rightSection` to push it right.

**SideMenu**: `side-menu/Side-Menu.tsx`
- Props: `{ hideSideMenu: boolean; links: CommonNavaigationLink[]; animated: boolean }`
- `CommonNavaigationLink = { name; url; icon; subLinks?: { name; url; icon }[] }` (`Models/CommonModels`).
- 280px (`w-70`) column, `bg` primary, white logo `/horizontalWhite.png`. Slides in from the left when `animated`.
- Active link (`useMatch(url)` or `url/*`) gets a white background. Sub-links show only while the parent route is active.
  Clicking navigates with `useNavigate`. **Requires router.**
- **Always mount twice** (desktop + mobile), see Recipe 1.

### Inputs

**CommonInputField**: `common-components/common-input-field.tsx`
- Base props: `label: string; id: string; placeHolder?; icon?: string (boxicon class, right side); loading?: boolean (spinner replaces icon);
  locked?: boolean (grey, disabled, shows ✕); unlock?: () => void (✕ click); onFocus?; onBlur?; disabled?`
- Discriminated by `type`:
  | `type` | `value` | `setValue` |
  | :-- | :-- | :-- |
  | `"text" \| "text-box" \| "password"` | `string` | `Dispatch<SetStateAction<string>>` |
  | `"number"` | `number` | `Dispatch<SetStateAction<number>>` |
  | `"date"` | `Date \| null` | `Dispatch<SetStateAction<Date \| null>>` (format `dd/MM/yyyy`, clearable) |
  | `"check"` | `boolean` | `Dispatch<SetStateAction<boolean>>` |
- Gotchas:
  - `"check"` **ignores `label`** and always shows `strings.rememberMe`. Add a label prop path if you need other checkboxes.
  - `"number"` actually calls `setValue` with the input's **string** value. Wrap with `Number()` if the type matters.
  - `locked`, `disabled`, `onFocus` and `onBlur` only apply to text/number/password (not date/text-box/check).
  - The label renders above the field (`flex-col gap-4`).

**DropDownMenu**: `common-components/drop-down-menu.tsx`
- Props: `{ choice: {id; name} | null; setChoice: Dispatch<SetStateAction<{name; id} | null>>; options: {id; name}[]; label: string; id: string }`
- A static select: focusing the field opens the list. Picking an option sets `choice` and locks the field. ✕ clears it.
  Empty `options` shows `strings.noResultsFound`. Wrapper is `w-fit`. Give the parent a width.

**SearchBar**: `common-components/search-bar.tsx` (the "lookup field")
- Props: `{ searchFunction: (s: string) => Promise<{name; id}[]>; label: string; minimumSearchLength?: number (default 3) }` plus
  - `type: "Select"`, `choice: {name; id} | null`, `setChoice: Dispatch<SetStateAction<{name; id} | null>>` (**use this**), or
  - `type: "Auto"`, `choice: string`, `setChoice: Dispatch<SetStateAction<string>>`
- Select mode: typing ≥ min chars → 1000 ms debounce → `searchFunction` → result list. Clicking a result sets `choice` and locks the field. ✕ unlocks it.
- Gotchas:
  - **Wrap `searchFunction` in `useCallback`**. It is an effect dependency, so an inline function re-fires the search every render.
  - Input `id` is hard-coded `"search"`, so two SearchBars on one page share an id.
  - **`"Auto"` mode is broken:** the timer is cleared right after being set, and the field is always locked (`"" !== null`). Fix it before using it.
  - The results list's "show" condition uses a hard-coded `3`, not `minimumSearchLength`.
  - Results are absolutely positioned. Give the parent `relative` and a width (e.g. `w-72 relative`).

### Actions & overlays

**CommonButton**: `common-components/common-button.tsx`
- Props: `{ type: "primary" | "secondary" | "dark" | "light" | "cancel"; size: "full" | "basic"; children; onClick: () => void; disabled?: boolean; style?: CSSProperties }`
- Themes: primary = indigo, secondary = purple, dark = black, cancel = rose-600, light = white with purple text. Hover inverts to a white background with a colored border.
  `full` = `w-full`, `basic` = `w-fit min-w-24`. Children are laid out in a row with gap-4, so an icon plus text works.

**CommonDialouge**: `common-components/common-dialouge.tsx`
- Props: `{ showDialouge: boolean; closeDialouge: () => void; sizeType?: "small" | "basic" | "medium" | "large" (default medium) }`
- Widths: small 15vw, basic 20vw, medium 35vw, large 60vw (min 55vw on mobile, 35vw on md). Scales in on Y.
- **It is a shell:** the content is a hard-coded `strings.title` header plus a ✕. It has **no `title`/`children` props yet**.
  Add `title?: string; children?: ReactNode` when you need real content.
- Must be placed in a CSS grid **on the same cell as the page** (`row-start-1 col-start-1`), see Recipe 3. Height is
  `calc(100vh - 68px)` (assumes NavBar). `redux display.showDialouge` exists for global control.

**CommonAnimationWrapper**: `common-components/common-animation-wrapper.tsx`
- Props: `{ children; condition?: boolean (default true); fade?: boolean (default true); scaleOnX?; scaleOnY?; slideOnX?; slideOnY? }`
- `AnimatePresence` + `motion.div` (`relative`), 0.2s. Mounts and unmounts children based on `condition`. slideOnX = from -100% x, slideOnY = from -200% y.

**CommonSuccessScreen**: `common-components/common-success-screen.tsx`
- Props: `{ successText: string; redirectText: string; redirectUrl: string }`
- Logo, then the success heading, then a primary button that `navigate(redirectUrl)`. Grid-cell classes (`row-start-1 col-start-1`) let it overlay page content. **Requires router.**

**LoginForm**: `common-components/login-form.tsx`
- No props. Logo, "LOGIN" title, username and password fields, full-width Login button. **The submit handler is empty (`onClick={() => {}}`)**.
  Wire it to a service and `setLoggedInState(true)`.

**LoadingSpinner**: `common-components/Loading-Spinner.tsx`
- Props: `{ size?: number }` (default 8 → 32px; size × 4 px). Inline ring spinner.

**FullPageSpinner**: `common-components/Full-page-spinner.tsx`
- No props. A 25vh ring centered in its parent (`w-full h-full`).

### Data display

**DataTable\<T>**: `data-displays/data-table.tsx`
- Props: `{ headers: string[]; dataKeys: (keyof T)[]; data: T[]; tableLabel: string; noDataFound?: string }`
- Renders a card: title, then a table (`headers[i]` ↔ `dataKeys[i]`; `Date` → `toLocaleDateString`, string/number shown, other types blank), then PaginationHandler.
- **Work in progress. It is not usable as-is:** `loading` is internal state fixed at `true`, so it **always shows the spinner**.
  `error` is fixed at `false`. Pagination metadata is never set, and `data` isn't sliced per page. Rows have no `key`.
  Before using it, turn `loading`/`error`/`pagination` into props (or fetch inside), and add `key`s.

**PaginationHandler**: `data-displays/pagination-handler.tsx`
- Props: `{ pagination: PaginationMetaData; dispatch: Dispatch<PaginationAction> }`. Both come from `usePagination`.
- "Previous" (cancel style), numbered pages (active = emerald), "Next" (secondary style). Buttons auto-disable at the bounds.

**usePagination**: `Logic/services/paginationHelper.ts`
- `const { pagination, dispatch } = usePagination({ page_index: 1, page_size: 10, total_count: 0, total_pages: 0 })`
- Actions: `{type:"NEXT"}`, `{type:"PREVIOUS"}`, `{type:"SET_PAGE", payload:n}` (clamped), `{type:"SET_METADATA", payload:{total_count, total_pages}}`.
  Dispatch `SET_METADATA` after each fetch. Watch `pagination.page_index` in an effect to refetch.

---

## 5. State (Redux)

- `store.ts`: `{ auth: authReducer, display: displayReducer }`. Exports `RootState` and `AppDispatch`.
- `auth-slice`: `{ loggedIn: boolean }`, action `setLoggedInState(boolean)`.
- `display-slice`: `{ showDialouge: boolean }`, action `setShowDialouge(boolean)` (App.tsx currently uses local state instead).
- New slice: create `src/interface-slices/<name>-slice.ts` with `createSlice`, add it to `store.ts` `reducer`.
- Use: `const loggedIn = useAppSelector(s => s.auth.loggedIn); const dispatch = useAppDispatch(); dispatch(setLoggedInState(true));`

## 6. Services & DI

- `ISendRequest.sendRestAPIRequest<T>(method: "GET"|"POST"|"PUT"|"DELETE", url, body?) → Promise<{status; data: T}>`. Implemented by `Axios`.
- `ITestingRequests` / `TestRequest`: `fetchUsers(name)`, `fetchProducts(name)` against json-server. Demo only.
  (`fetchUsers` uses json-server v1 `name:contains=`. `fetchProducts` uses the old `name_like=` syntax, which v1 may ignore.)
- Container: `import appinjector from "./DI";` → `appinjector.resolve("ITestRequest")`. Tokens: `"ISendRequest"`, `"ITestRequest"`.
- Base URLs are hard-coded `http://localhost:3000`. For a real project, add an env-based base URL (`import.meta.env.VITE_API_URL`).

---

## 7. Recipes

### Recipe 1: App shell (what `App.tsx` does)
```tsx
const [hideSideMenu, setHideSideMenu] = useState(true);
const links: CommonNavaigationLink[] = [
  { url: "/Home", name: strings.home.en, icon: "bx bxs-home",
    subLinks: [{ url: "/Home/Hotel", name: strings.hotel.en, icon: "bx bx-home-alt" }] },
];
<MainContainer>
  <div className="hidden lg:flex lg:w-82"><div className="fixed">
    <SideMenu hideSideMenu={false} animated={false} links={links} />
  </div></div>
  <div className="flex lg:hidden">
    <SideMenu hideSideMenu={hideSideMenu} animated links={links} />
  </div>
  <ContentContainer dimTheLights={!hideSideMenu} onClick={() => setHideSideMenu(true)}>
    <NavBar hideSideMenu={hideSideMenu} setHideSideMenu={setHideSideMenu} />
    <div className="grid min-w-0 flex-1 h-full w-full">
      <div className="row-start-1 col-start-1 z-10 p-8">{/* page / <Routes> */}</div>
      <CommonDialouge showDialouge={open} closeDialouge={() => setOpen(false)} />
    </div>
  </ContentContainer>
</MainContainer>
```
Pages: put `<Routes><Route path="/Home" element={...}/></Routes>` (from `react-router`) inside the page cell.

### Recipe 2: Lookup field
```tsx
const [choice, setChoice] = useState<{ id: string; name: string } | null>(null);
const svc = appinjector.resolve("ITestRequest");
const search = useCallback(async (t: string) => (await svc.fetchUsers(t)).map(u => ({ id: u.id, name: u.name })), [svc]);
<div className="w-72 relative">
  <SearchBar type="Select" label={strings.<key>.en} searchFunction={search} choice={choice} setChoice={setChoice} />
</div>
```

### Recipe 3: Overlay grid (dialog / success screen)
The page content and the overlay share one grid cell: `<div className="grid">` → children both `row-start-1 col-start-1`,
page `z-10`. The dialog switches itself to `z-10` with a dim background when open.

### Recipe 4: New DI service
1. `src/Logic/interfaces/IFoo.ts` → `export interface IFoo { getAll(): Promise<Foo[]> }`
2. `src/Logic/services/Foo.ts`:
   ```ts
   export class Foo implements IFoo {
     public static inject = ["ISendRequest"] as const;
     constructor(private api: ISendRequest) {}
     async getAll() { return (await this.api.sendRestAPIRequest<Foo[]>("GET", `${BASE}/foo`)).data; }
   }
   ```
3. `src/DI.ts`: chain `.provideClass("IFoo", Foo)`. Resolve with `appinjector.resolve("IFoo")`.

### Recipe 5: New component checklist
1. Put it in the matching folder (`common-components/`, `data-displays/`, `containers/` …), kebab-case file, default export, `interface <Name>Props`.
2. Text → `string.ts` keys (en + ar). Colors → new group in `color.ts` (full literal classes).
3. Reuse `CommonInputField` / `CommonButton` / `CommonAnimationWrapper` instead of raw elements.
4. Add a section to §4 of this file (path, props, behavior, gotchas).
5. Run `npm run build` and `npm run lint`.

### Recipe 6: Starting a new project from this template
1. Copy the repo (or `src/`, `public/`, `index.html`, configs). Update `package.json` name and the `<title>` in `index.html`.
2. Replace the logos in `public/` (keep the file names or update `SideMenu`, `LoginForm`, `CommonSuccessScreen`).
3. Re-theme in `color.ts`. Rewrite the `string.ts` values. Replace the `links` in `App.tsx` and add `<Routes>`.
4. Replace `TestRequest` with real services. Add slices as needed.

---

## 8. Known Issues / TODO (from `.todo` and review)

- Not done yet: cleanup refactor, color *theming* (runtime theme switching), tests, notification box component.
- DataTable is WIP (§4). SearchBar `"Auto"` is broken (§4). CommonDialouge has no content props (§4).
- `CommonInputField` `"check"` ignores its label. `"number"` emits strings.
- `MainContainer.onClick` is ignored. In `CommonDialouge` the root has a duplicated `bg-black/40`, so the overlay stays dark even when it's closed (check this before relying on it).
- Lint warning: missing deps in SearchBar `useEffect`.
