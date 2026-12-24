# Decision log — Mini-shop (Task 3)

## 2026-12-24 — State library: Redux Toolkit

- **Did:** Chose the state library for the whole task (decision only — no code yet).
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability model, DevTools/middleware (incl. persistence), store testing/reset, pairing with the Task 4 query library. Reading: `docs/state-management.md` → _Theory_ (both paths) + _Questions to weigh_; official docs linked there.
- **Decision & justification:** Redux Toolkit — student's words: the reducer model is familiar from `useReducer` in earlier tasks; Redux DevTools out of the box make cart actions/state easy to debug; selective subscriptions via `useSelector`; canonical stack that continues into Task 4 (RTK Query).
- **Concepts explained:** none this step — student came with the reasoning already.
- **TODO:** sketch the app plan (components, where state lives); then the store-shape/slices decision.

## 2026-12-24 — Router: React Router (light decision)

- **Did:** Student sketched the app plan (component tree, FakeStore API as product source, state placement hypotheses). Router picked; no code yet.
- **Options considered:** React Router / TanStack Router / no router. Criteria: what "persists across navigation" (Feature 4) actually requires, setup cost vs what the student already knows from the Routing task, stack fit. Reading: `docs/router.md`.
- **Decision & justification:** React Router (`BrowserRouter`) — student's words: same router as in the previous task, already familiar.
- **Concepts explained:** difference between `useReducer` (state owned by one component) and Redux (store lives outside the React tree; `Provider` passes the store reference, `useSelector` both reads **and subscribes** the component).
- **TODO:** store-shape/slices decision pending: products in store vs fetch-hook; cart item shape (id+qty vs product snapshot).

## 2026-12-24 — Store shape: products slice + minimal cart items

- **Did:** Decided what lives in the store and the cart item shape; no code yet.
- **Options considered:** (A) products slice in the store via `createAsyncThunk` vs (B) custom fetch hook outside the store (Task-2 style); cart item as `{productId, quantity}` vs a product snapshot. Criteria: what Feature 3 ("Products + cart in the store") demands, who needs product data and when (CartPage on a direct `/cart` open), `addToCart` payload shape, duplication vs single source of truth, unit-testability. Reading: `docs/state-management.md` → RTK path (Redux Essentials parts 3 & 5).
- **Decision & justification:** Option A + `{productId, quantity}` — student's words: products slice makes product data available to any component; CartPage takes titles/prices from the slice and dispatches `fetchProducts` itself if products aren't loaded; `addToCart` payload is just `productId` — the reducer creates a line with `quantity: 1` or increments the existing one; price lives only in the products slice — count and total are computed by selectors; minimal cart items keep one source of truth; slices are pure functions, unit-tested directly like Task 1's `savedLocations`.
- **Concepts explained:** `useSelector` reads **and subscribes**; open design question flagged: how fetch status distinguishes "not fetched yet" from "fetching right now" (double-fetch guard).
- **TODO:** implement `productsSlice` + `fetchProducts` thunk + api layer + `configureStore`/`Provider`; then cartSlice.
