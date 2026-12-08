# Hotel Management – Front End

A web app for running a hotel chain day to day. **Staff** manage branches, rooms, reservations, dining,
activities and guest requests from a management portal. **Guests** get a personal portal for their stay,
where they ask for room service, chat with staff and leave feedback.

It is the front end of the hotel back end (`D:\hotel back-end`: Express + Prisma, JWT, Socket.IO). It can also
run on its own with built-in demo data.

---

## Who uses it

| Role | Access |
| :-- | :-- |
| **Admin** | Everything, including staff accounts |
| **Manager** | The whole portal; creates and deletes branches, rooms, activities, restaurants, menus, attractions and forms |
| **Staff** | Daily operations: reservations, clients, bookings, orders, room service, chats, announcements |
| **Guest** | A temporary account that only works for the length of their stay |

Each role only sees the pages and buttons it is allowed to use. Signing in takes a guest to the guest portal
and staff to the management dashboard.

---

## Management portal (staff)

### Dashboard
- Live counts of pending room-service requests, available rooms, reservations and clients
- Shortcuts to every section the user's role can open

### Front desk
- **Reservations**: create a stay for an existing client or register a new one in the same form; pick the
  branch, dates and room (only free rooms are offered) and add a discount. Each stay is marked upcoming,
  in progress or ended, and the list filters by branch or client.
- **Guest access**: one click emails the guest a one-time code and a link to activate their guest account.
- **Clients**: search by name, email or phone, edit contact details and see each client's stays. Deleting a
  client's last reservation removes the client too.
- **Rooms**: filter by branch, type (studio, double, king, penthouse) and availability; free a room in one click.
- **Branches**: see each branch's rooms, reservations and restaurants, and jump straight to its rooms.

### Guest services
- **Room service**: guest requests appear instantly with the guest's name, room and branch. Staff resolve them
  with an optional note, and the guest is notified straight away.
- **Chats**: start conversations with one or more guests and message them in real time.
- **Announcements**: tell guests the buffet is open, either everyone or only the guests at one branch.

### Activities & dining
- **Activities**: diving, tours, spa and so on, with a price per person.
- **Activity bookings**: book a client in for a date and group size. The price is worked out automatically
  (price × persons), can be overridden, and supports discounts. Filter by activity, client or dates.
- **Restaurants & menus**: restaurants per branch, each with its own menu of dishes and prices.
- **Orders**: choose a restaurant, add dishes with + / − counters and see the total update as you go; filter by
  restaurant and dates.
- **Attractions**: nearby places to visit for each branch, with location and distance.

### Forms & feedback
- **Form builder**: create forms from text, number, single-choice and multiple-choice questions, and reorder them.
  Once a form has answers, only its name can change, so earlier answers stay meaningful.
- **Submissions**: read answers by form or by reservation (each reservation links to its guest's feedback),
  or fill in a form for a reservation yourself.
- Three guest forms come built in: **PR**, **staff review** and **branch review**.

### Administration
- **Users** (admin only): register staff accounts with a role, look users up and activate or deactivate them.

---

## Guest portal

1. **Activate**: the guest opens the link from the invitation email, enters the 6-digit code and picks a
   password. Their account stays valid until check-out.
2. **My stay**: a welcome page showing how long their access lasts.
3. **Room service**: ask for anything during the stay and follow each request's status live.
4. **Chats**: talk with hotel staff in real time.
5. **Restaurants**: browse the restaurants and their menus with prices.
6. **Attractions**: discover places to visit nearby.
7. **Feedback**: fill in the PR, staff review and branch review forms, once per stay.

Guests also get a live pop-up when the buffet opens, a request is resolved or a staff member messages them.

---

## Throughout the app

- **Live updates**: room service, chats and announcements arrive instantly without refreshing.
- **Stays signed in**: expired sessions renew silently in the background; users only go back to the login page if
  their account is deactivated or expires.
- **Clear feedback**: every save and delete shows a success or error message, and deletions ask for confirmation.
- **Works on phones**: the side menu becomes a slide-out drawer on small screens.
- **Demo mode**: runs entirely on built-in sample data, with no back end needed.

---

## Getting started

```bash
npm install
cp .env.example .env          # API and socket URLs
npm run dev                   # with the back end running on http://localhost:3000
npm run dev:stub              # demo mode: sample data, no back end needed
```

**Demo accounts** (demo mode):

| Role | Email | Password |
| :-- | :-- | :-- |
| Admin | `admin@hotel.local` | `Admin@12345` |
| Manager | `manager@hotel.local` | `Manager@123` |
| Staff | `staff@hotel.local` | `Staff@1234` |
| Guest | `guest@hotel.local` | `Guest@1234` |

In demo mode every guest activation code is `123456`, and the reservations page shows the activation link
instead of sending an email.

With the real back end, log in with the seeded admin (`admin@hotel.local / Admin@12345`, created by
`npm run db:seed` in the back-end project).

### Settings (`.env`)

| Variable | Default | Purpose |
| :-- | :-- | :-- |
| `VITE_API_URL` | `http://localhost:3000/api` | REST API address |
| `VITE_SOCKET_URL` | `http://localhost:3000` | Live updates server |
| `VITE_USE_STUBS` | `false` | `true` = demo mode |

### Scripts

| Script | What it does |
| :-- | :-- |
| `npm run dev` / `npm run dev:stub` | Start the app (real API / demo data) |
| `npm run build` | Typecheck and build for production |
| `npm run lint` | Lint the code |
| `npm test` | Unit tests |
| `npm run test:smoke` | End-to-end check against a running back end (creates and removes its own data) |

---

## Tech stack

React 19 · TypeScript · Tailwind CSS 4 · Vite · Redux Toolkit · React Router 7 · Motion · Socket.IO client ·
typed-inject (dependency injection) · Vitest

Every request to the server goes through one injected transport (`ISendRequest`). Each feature has an interface,
a demo implementation and a real one, and the setting above picks which is used. Developer details are in
[AGENTS.md](AGENTS.md), and the build plan is in [claude_plan.md](claude_plan.md).
