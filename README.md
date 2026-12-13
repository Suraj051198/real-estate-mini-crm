# Mini CRM: Real-Estate Lead Management

A lead-management dashboard for a real-estate sales team. It covers capturing enquiries, filtering and searching them, moving each lead through the sales pipeline (New → Contacted → Site Visit → Negotiation → Booked / Lost), logging notes, and exporting to CSV.

Built with React + Vite as a front-end-only app. Data lives in the browser (`localStorage`), seeded with 28 sample leads.

**Live demo:** _add the Vercel URL here after deploying_

### Demo login

| Email           | Password   |
| --------------- | ---------- |
| `admin@hon.com` | `admin123` |

The login page shows these credentials and has a **Fill demo credentials** button.

## Screenshots

| Desktop dashboard | Mobile dashboard |
| --- | --- |
| <img src="docs/screenshots/dashboard-desktop.png" alt="Desktop dashboard" width="560"> | <img src="docs/screenshots/dashboard-mobile.png" alt="Mobile dashboard" width="220"> |

| Lead detail | Add lead (mobile) | Login |
| --- | --- | --- |
| <img src="docs/screenshots/lead-detail.png" alt="Lead detail" width="380"> | <img src="docs/screenshots/add-lead-mobile.png" alt="Add lead form on mobile" width="200"> | <img src="docs/screenshots/login.png" alt="Login" width="320"> |

## Getting started

Requires Node.js 20.19+ (Vite 7).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script               | What it does                                      |
| -------------------- | ------------------------------------------------- |
| `npm run dev`        | Start the dev server                              |
| `npm run build`      | Production build into `dist/`                     |
| `npm run preview`    | Serve the production build locally                |
| `npm test`           | Run all tests once (Vitest)                       |
| `npm run test:watch` | Re-run tests on every save                        |
| `npm run coverage`   | Run tests with a coverage report (`coverage/`)    |
| `npm run lint`       | Run ESLint                                        |

## Requirement checklist

### Part A

- ✅ Leads table with name, phone, project, budget, source, status and created date
- ✅ Seed data: 28 leads in `src/data/leads.json`, loaded on first visit
- ✅ Data persists in `localStorage` (survives refresh)
- ✅ Search by name or phone (case-insensitive, 300 ms debounce)
- ✅ Filter by status
- ✅ Summary cards: total leads and a count for each status
- ✅ Add Lead form in a modal, with validation:
  - every field required
  - phone must be a 10-digit Indian mobile number (`/^[6-9]\d{9}$/`)
  - email format check
  - budget in whole rupees (digits only), greater than 0 and at most ₹1,000 Cr
  - error message under each field
  - **bonus:** duplicate phone numbers are rejected
- ✅ Lead detail page (`/leads/:id`)
- ✅ Responsive: table on tablet/desktop (`md` and up), card list on mobile

### Part B

- ✅ Login page with protected routes; logged-out users are redirected to `/login`, and sent back to the page they asked for after signing in
- ✅ Logout
- ✅ Update a lead's status from the detail page
- ✅ Add notes to a lead (newest first, with date and time)
- ✅ Filter by source and by project, plus a **Clear filters** button
- ✅ Sort by date (newest/oldest), budget (high/low) and name (A–Z)
- ✅ Pagination: 10 rows per page with "Showing 11–20 of 28"; any filter, search or sort change returns to page 1
- ✅ "Leads by source" bar chart (Recharts)
- ✅ Export the filtered leads to CSV (`leads_YYYY-MM-DD.csv`)

### Extras

- Empty state ("No leads found") with a quick **Clear filters** action
- **Reset demo data** button to restore the original 28 leads
- Toast messages after adding a lead, changing status, adding a note, exporting and logging out
- Clicking a summary card filters the table by that status
- The chart is lazy-loaded, so the main bundle is about 285 kB instead of 714 kB
- Logging out in one tab logs out every open tab
- CSV export guards against spreadsheet formula injection
- 122 automated tests: 98 unit tests and 24 component tests (see [Testing](#testing))

## Testing

All 122 tests run with **Vitest** in a jsdom environment. Component tests use **React Testing Library** with `user-event`.

```bash
npm test             # run once
npm run test:watch   # re-run on save
npm run coverage     # coverage report in the terminal and in coverage/index.html
```

**Unit tests (98):** pure functions, no rendering.

| File | What it checks |
| --- | --- |
| `utils/validators.test.js` | Every form rule: required fields, Indian mobile numbers (rejects `0000000000`, `+91…`, 9/11 digits), duplicate phone, email format, budgets such as `0`, `12.5`, `1e20` and amounts over the limit |
| `utils/format.test.js` | ₹ lakh/crore formatting, including the boundary (99,99,999 → `₹1 Cr`, not `₹100 L`); `—` for invalid dates |
| `utils/exportCsv.test.js` | RFC 4180 escaping, formula-injection guard, UTF-8 BOM, `leads_YYYY-MM-DD.csv` name, Blob download and clean-up |
| `context/leadsReducer.test.js` | Each action returns new state without mutating the old one; loading from empty, corrupted or malformed `localStorage` |
| `hooks/useLeadsQuery.test.js` | Search (name, phone, spaced phone), filters, every sort, pagination including bad page numbers |
| `utils/chartAxis.test.js` | Whole-number chart ticks that end on the axis maximum |

**Component tests (24):** `App.test.jsx` renders the whole app (routes and providers inside a `MemoryRouter`) and uses it the way a person would.

- **Auth:** login errors, redirect to `/login` and back to the requested page, logout, and logout from another tab or a back/forward-cache restore
- **Dashboard:** summary counts, search, combined filters, filtering from a summary card, sorting, pagination (with reset to page 1), empty state, CSV export of the filtered leads, reset demo data
- **Add Lead:** an error under every field, focus on the first invalid field, duplicate phone, saving, closing with Escape
- **Lead detail:** status update saved to storage, notes (newest first, button disabled for blank notes), unknown lead id

`Pagination.test.jsx` covers the `1 … 5 6 7 … 12` page list.

The Recharts chart needs real browser layout, which jsdom doesn't have, so the component tests replace it with a stub. That's why `components/dashboard` shows low coverage below.

**Coverage:** 94% of statements, 90% of branches, 95% of lines.

<img src="docs/screenshots/coverage.png" alt="Coverage report" width="720">

Bugs found during review were fixed test-first: write a failing test that reproduces the bug, fix it, see the test pass. Each fix is a separate `fix:` commit together with its tests.

## Design decisions

### Summary cards and chart count all leads, not just the filtered ones

The cards answer "what does my whole pipeline look like?" If they followed the filters, applying `Status = Booked` would turn every other card into 0, and they would only repeat what the table already shows. So the cards and the chart always use the full lead list, while the table and the CSV export use the filtered list. Clicking a card is a shortcut to filter the table by that status.

### Context + `useReducer` instead of Redux

- The app has one shared piece of data (the leads list) and four ways to change it (`ADD_LEAD`, `UPDATE_STATUS`, `ADD_NOTE`, `RESET_DATA`). Redux Toolkit would add a store, slices and a dependency without solving a problem we have.
- `useReducer` still gives the main benefit of the Redux pattern: every state change goes through one pure, testable function (`src/context/leadsReducer.js`).
- The reducer stays pure. Ids and timestamps are created in the action helpers in `LeadsContext.jsx` before dispatching, never inside the reducer.
- Search, filter, sort and page state is UI state for the dashboard only, so it stays local in the `useLeadsQuery` hook rather than going into global state.

### `localStorage` for persistence

There is no backend in scope, and `localStorage` is enough for a single-user demo.

- **First load:** `useReducer(leadsReducer, undefined, loadLeads)` uses a lazy initializer. `loadLeads()` reads `hon_crm_leads` and drops any lead that doesn't have the expected shape (`isValidLead`). If nothing usable is left (missing, corrupted or malformed data), it falls back to a copy of the seed JSON. Without that check, a hand-edited value such as `[{"id":"x"}]` would crash the dashboard.
- **Saving:** a `useEffect` on `leads` writes the array back to `localStorage` after every change.
- **Auth:** the login flag is stored under a separate key (`hon_crm_auth`), so logging out does not delete leads.
- **Keeping auth in sync:** React state can go stale while `localStorage` changes underneath it. `AuthContext` re-reads the flag on two browser events: `storage` (another tab logged out) and `pageshow` (the page came back from the browser's back/forward cache with its old state). Before this, a second tab stayed fully usable after logging out in the first one.

### Data flow

```
leads.json (seed, 28 leads)
      ↓  only if localStorage is empty
LeadsContext (useReducer)  ⇄  localStorage "hon_crm_leads"
      ↓
useLeadsQuery: search → filter → sort → paginate   (each step in useMemo)
      ↓
SummaryCards · LeadsChart · LeadsToolbar · LeadsTable / LeadCard · Pagination · Export CSV
```

Each pipeline step is a pure function (`filterLeads`, `sortLeads`, `paginate`) wrapped in `useMemo`. A step re-runs only when its own inputs change, so changing page doesn't re-filter or re-sort. The pure functions are unit-tested without rendering anything.

### Other notes

- **Protected routes:** `ProtectedRoute` is a layout route. It renders `<Outlet />` when logged in, and otherwise `<Navigate to="/login" state={{ from: location }} />`. The login page reads `state.from` to send the user back after signing in.
- **CSV escaping:** a value that contains a comma, double quote or line break is wrapped in quotes, and inner quotes are doubled (`"` → `""`), following RFC 4180. The file starts with a UTF-8 BOM so Excel shows characters such as `₹` and names in Marathi or Hindi correctly.
- **CSV formula injection:** Excel and Google Sheets run a cell that starts with `=`, `+`, `-` or `@` as a formula, so a lead named `=HYPERLINK(...)` could do something when the file is opened. Such text values get a leading `'`, which makes them plain text (the OWASP recommendation).
- **Shared constants:** statuses, sources, projects and sort options are defined once in `src/constants/index.js`. Dropdowns, filters, badges, cards and the chart all read from there.
- **IDs:** the app uses a small `createId()` helper instead of `crypto.randomUUID()`, which only exists on HTTPS or localhost and would crash when testing on a phone over the LAN.
- **Deep links on Vercel:** `vercel.json` rewrites every path to `index.html`, so refreshing `/leads/L005` doesn't return a 404.

## Folder structure

```
src/
├── data/leads.json              # 28 seed leads
├── constants/index.js           # statuses, sources, projects, sort options, storage keys
├── context/
│   ├── AuthContext.jsx          # demo login/logout, persisted flag
│   ├── LeadsContext.jsx         # provider + action helpers + localStorage sync
│   ├── leadsReducer.js          # pure reducer: ADD_LEAD, UPDATE_STATUS, ADD_NOTE, RESET_DATA
│   └── ToastContext.jsx         # small toast notifications
├── hooks/
│   ├── useLeadsQuery.js         # search → filter → sort → paginate
│   └── useDebounce.js
├── utils/
│   ├── validators.js            # lead form validation
│   ├── exportCsv.js             # CSV building, escaping, download
│   ├── format.js                # ₹45 L / ₹2.1 Cr, dates
│   ├── chartAxis.js             # whole-number ticks for the chart
│   └── id.js
├── components/
│   ├── layout/                  # AppLayout, Navbar, ProtectedRoute
│   ├── dashboard/               # SummaryCards, LeadsChart
│   ├── leads/                   # LeadsToolbar, LeadsTable, LeadCard (mobile), Pagination,
│   │                            # StatusBadge, LeadForm, AddLeadModal
│   └── common/                  # Button, Input, Select, Modal, EmptyState
├── pages/                       # Login, Dashboard, LeadDetail
├── AppProviders.jsx             # Toast + Auth + Leads providers (shared by the app and tests)
├── setupTests.js                # jest-dom matchers, clears localStorage after each test
└── test/renderApp.jsx           # test helper: render the app at a URL, log in
```

Tests (`*.test.js`, `*.test.jsx`) sit next to the code they test.

## Deployment (Vercel)

1. Push this repo to GitHub.
2. In Vercel, choose **Add New → Project** and import the repo. Vercel detects Vite: build command `npm run build`, output directory `dist`.
3. Deploy. `vercel.json` already contains the SPA rewrite.

## What I would improve next

- **Backend and API:** a real database and REST/GraphQL API (e.g. Node + Express + MongoDB), with React Query for fetching and caching.
- **Real authentication:** hashed passwords, JWT or session cookies, and roles (admin vs. sales agent, with agents seeing only their own leads).
- **Edit and delete leads**, assign leads to agents, and schedule follow-up reminders.
- **Filters in the URL** (`?status=Booked&page=2`), so a filtered view can be shared and survives the back button.
- **Sync leads between tabs:** login is already synced, but leads are not yet. If two tabs edit at the same time, the last tab to save overwrites the other tab's changes. A `storage` listener in `LeadsContext` would fix that.
- **End-to-end tests** with Playwright running in CI on every push.
- **CSV import** for bulk-adding leads.
