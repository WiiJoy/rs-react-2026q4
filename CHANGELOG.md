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
