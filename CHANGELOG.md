# Decision log — Character Catalog (Task 2)

## 2026-12-17 — Router choice: React Router

- **Did:** Chose the routing library for the app. No code written yet — this decision gates router setup.
- **Options considered:** React Router vs TanStack Router. Criteria discussed: the API surface this task needs (nested layouts, route params, search params, `Outlet`), the data-loading model, learning/bundle cost, and how the choice pairs with later state/query library choices (mentioned without steering). Reading: `docs/router.md` → _Getting Started_ / _API Reference_; TanStack Router official docs.
- **Decision & justification:** Student chose **React Router** — "the described API strongly resembles React Router's basic API; there are plenty of examples and the documentation is clear, so I can figure it out along the way."
- **Concepts explained:** The coaching setup for this task (student drives decisions, AI coaches); what a "decision gate" is; neutral criteria for comparing routers.
- **TODO:** Next decision point: **data vs declarative mode** (React Router). After that: URL schema for pagination / detail / search.

## 2026-12-17 — React Router mode: declarative

- **Did:** Chose how the app fetches data and where loading/error live. No code written yet.
- **Options considered:** Declarative mode (`<BrowserRouter>` + component-tree routes, fetching inside components) vs data mode (`createBrowserRouter` + `<RouterProvider>`, route-level loaders/actions). Criteria: where loading/error states live in a small app, how master-detail beside the list fits, testability with RTL, what a routing-focused task should teach. Reading: `docs/router.md` → _Getting Started_ (declarative installation/routing) and _API Reference_ (`RouterProvider`, data-router links).
- **Decision & justification:** Student chose **declarative mode** — "do the fetch right in the component, keep loading and error in plain `useState`; for a simple app that should be enough."
- **Concepts explained:** What route-level loaders (data mode) are vs component-driven fetching (declarative mode).
- **TODO:** Install `react-router` per the declarative installation guide. Next decision point: **URL schema** for pagination / detail / search.

## 2026-12-17 — URL schema: mixed (path for detail id, query for page & search)

- **Did:** Chose the URL shape for the list page, search, and selected detail. No code written yet.
- **Options considered:** (1) all state in search params (`?page=2&details=1&search=rick`); (2) page + detail as dynamic path segments; (3) mixed split. Criteria discussed: is the full visible state recoverable from the URL alone (share/bookmark), back/forward behavior, "URL always matches visible state", which hook expresses which part (`useParams` vs `useSearchParams`), and the task's constraints (FAQ: page must always be in the URL, even `?page=1`; Feature 4: the URL reflects page + selected item). Reading: `docs/router.md` → _Basic Routing_ (URL values) and _Hooks_ (`useParams`, `useSearchParams`).
- **Decision & justification:** Student chose a **mixed schema** — "page and search fit naturally as query params, while the id of the selected character goes in the path."
- **Concepts explained:** How URL parts map to hooks (`useParams` reads path segments, `useSearchParams` reads the query string); task constraints any schema must satisfy.
- **TODO:** Sketch the app plan together (routes config, components, state per component, fetch points, error surfacing). Open decision points later: unit-testing strategy (#4), E2E scope & structure (#5).

## 2026-12-17 — Init commit: react-router installed, declarative router wired

- **Did:** Installed `react-router` (^8.5.4 — the `react-router` package, per the current installation guide). The student wrapped the app in `<BrowserRouter>` in `src/main.tsx` — declarative mode, per the mode decision above. This is the first task commit, made together with the decision-log entries for Decisions 1–3. Lint, format, and unit tests verified green before committing.
- **Options considered:** No new options — this step implements the already-logged router/mode decisions; installing the library itself carries no design choice.
- **Decision & justification:** Follows from Decisions 1–2 (React Router, declarative mode).
- **Concepts explained:** Declarative mode means a `<BrowserRouter>` component at the root of the tree; since v7 the package is `react-router` and everything (including `BrowserRouter`, `Routes`, `Route`) imports from it directly.
- **TODO:** Student owes the plan sketch (routes / components / state / fetch / navigation). Open decision points: #4 unit-testing strategy, #5 E2E scope & structure.

## 2026-12-17 — Plan agreed: routes, components, state, data flow

- **Did:** Shaped the full app plan before any feature code. Route tree: `Layout` (header nav + `Outlet`) → `/` (`ListPage`) with nested child `character/:id` (`DetailPage` rendered through the list's `Outlet`), plus `about` and `*` (404). State ownership: page/search/id live only in the URL (`useSearchParams` / `useParams`); components keep data/page-count/loading/error in local `useState`. Fetches: `ListPage` on page/search changes, `DetailPage` on id; separate loading/error zones per area. Navigation: `NavLink` in the header, cards are `Link`s to `character/:id` carrying the current query, pagination writes the page query param, a new search resets page to 1. Search closes an open detail; pagination keeps it.
- **Options considered / criteria:** detail as child of the list route vs top-level (list must stay visible via `Outlet`); close control as a button → `useNavigate({ pathname: '/', search })` preserving the full query; default page when `page` is missing — first idea was an unconditional index-route `<Navigate to="/?page=1" replace />`; traced through "close a detail on page 3" it clobbered the existing page+search, so the student revised it (see Decision & justification); deep link to `/character/:id` without query handled by the same guard.
- **Decision & justification:** (1) Route ranking: `character/:id` vs `about` never compete — different first segments; prefix also chosen for readability. (2) New search closes an open detail (the new result set may not contain the selected card); pagination keeps it (same result set). (3) The default-page guard lives at the top of `ListPage`: if `page` is absent, render `<Navigate replace>` to the current pathname with the existing search params + `page=1`; otherwise no redirect — student's words: "same declarative Navigate with replace and clean history, but it no longer rewrites the whole address; query and path are untouched when they already exist." Placed in `ListPage` because it renders on both `/` and `/character/:id` as the parent, so one guard covers both entrances (deep links included).
- **Concepts explained:** route matching by segments and ranking; unconditional vs conditional redirects; `Navigate` + `replace` semantics; URL as the single owner of view state; fetch-race question (stale responses / effect cleanup) flagged for the fetch step.
- **TODO:** Build the skeleton: routes config → `Layout` with `Outlet` → stub pages → features one by one (list + pagination → detail → search → about → 404). Open decision points: #4 unit-testing strategy, #5 E2E scope & structure (due when tests start). Remember: pagination visible only after data loads; `?page=1` always in the URL.

## 2026-12-17 — Skeleton implemented; plan amendment: no index route

- **Did:** Implemented the skeleton per the plan: route config in `App.tsx`, `Layout` (two `NavLink`s + `Outlet`), stub pages — `ListPage` (with the logged `?page=1` guard), `DetailPage`, `AboutPage`, `NotFoundPage`; `App.test.tsx` adapted into 4 routing tests via a `MemoryRouter` + `initialEntries` helper. Verified green: oxlint, oxfmt, vitest (4 passed), `tsc --noEmit` + vite build. No `any`; function components only.
- **Options considered:** index route for `ListPage` (original plan) vs `ListPage` as the route `/` itself, with `character/:id` nested under it as an absolute-path child. Criterion: an index route cannot have children — the detail could not nest under it, breaking both the beside-the-list rendering and the guard's deep-link coverage.
- **Decision & justification:** Student dropped the index route — "index can't have children and only matches on `/`, that would break both the nested detail and the guard on deep links." The match chain for `/?page=2` and `/character/5?page=2` is identical, so the list stays mounted while a detail is open.
- **Concepts explained:** rules of hooks (why the early `<Navigate>` return must come after every hook call — React matches state to hooks by call order); route matching/ranking (static > params > `*`, so the catch-all only takes unmatched paths); `NavLink` `end` semantics for the Home link.
- **TODO:** Next feature: list fetch + URL-synced pagination (pagination visible only after load; page always in the URL). Kept in mind: `?page=abc` passes the guard (`.has` check) — pagination parsing will need to decide how to treat invalid values. Open decisions: #4 unit-testing strategy (candidate: assert the guard redirect lands on `/?page=1`), #5 E2E scope & structure.
