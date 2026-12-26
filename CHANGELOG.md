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

## 2026-12-24 — Step 1 implemented: api layer + productsSlice + store wiring

- **Did:** `src/api/productsApi.ts` (`Product` type, `unknown`-based type guards, fetch with HTTP-status error); `src/store/productsSlice.ts` (`fetchProducts` thunk, `status`/`error` state, selectors); `src/store/store.ts` (`configureStore`); `src/store/hooks.ts` (typed hooks via `.withTypes`); `Provider` in App with a temporary probe; smoke test no longer touches the network.
- **Options considered:** thunk `condition` semantics (`=== 'idle'` vs `!== 'loading'`); unit-test network isolation (module mock vs global fetch stub).
- **Decision & justification:** `condition: status !== 'loading'` — student's words: `=== 'idle'` made Retry dead (after an error the thunk would never start); `!== 'loading'` still cuts the StrictMode double-dispatch (second call sees `loading`) and lets retry work; accepted cost — `success` also passes, so refetch-on-mount policy moves to the component. Test isolation: `vi.stubGlobal('fetch')` — cuts the real network at the boundary, api module runs as-is, stub returns an empty list through the real type guard.
  > **Refetch policy (fetch on mount: "not loading" vs "idle/error only" — freshness vs quasi-cache):** Deferred by student — revisit at the UI step when the page that dispatches exists.
- **Concepts explained:** `createSlice` requires the `reducers` slot even when all cases live in `extraReducers`; the local "done" gate is lint + format + test + build, all green.
- **TODO:** cartSlice (add/remove/change quantity over `{productId, quantity}`), count/total selectors; UI: ProductsPage, CartPage, Header; theme Context; persistence decision later.

## 2026-12-25 — Step 2 implemented: cartSlice + selectors + contract tests

- **Did:** `src/store/cartSlice.ts` — `CartItem {productId, quantity}` in an array; `addToCart`, `changeQuantity({productId, delta})`, `removeFromCart`; selectors `selectCartItems` / `selectCartCount` / `selectCartTotal`; cart registered in `store.ts`. Unit tests for reducers and selectors, incl. same-reference no-op checks (`toBe`).
- **Options considered:** container (array vs `Record` keyed by productId); who enforces invariants (reducer vs UI); count semantics (sum of quantities vs number of lines); total edge semantics (`null` vs `0` vs partial sum).
- **Decision & justification:** Array container — student's words: only the array guarantees insertion order (numeric-like `Record` keys iterate ascending), natural iteration for totals, simple localStorage serialization. Reducer holds the contract: deltas driving quantity below 1 are ignored (same reference returned), unknown ids are silent no-ops; the UI additionally blocks the minus at `qty = 1`, but the invariant lives in the reducer and is pinned by reference tests. `selectCartTotal`: `null` when any line's price is missing — `quantity * undefined` is NaN and a partial sum is a lie; `0` for an empty cart even without products. `count` = sum of quantities (badge answers "how many units I am carrying"), pinned by a dedicated test so a silent semantic change fails CI.
- **Concepts explained:** `useSelector` re-runs selectors on every dispatch (even unrelated slices) — bare selectors must stay cheap; accepted O(lines × products) `find` lookups at FakeStore scale; same-reference no-op → `useSelector` bail-out → no re-render.
- **TODO:** UI step — App skeleton, ProductsPage, CartPage, Header badge (count + total, `null` → placeholder); money formatting (float accumulation in totals — where rounding belongs); refetch policy still deferred from step 1; then theme Context + rationale, persistence, tests, E2E.

## 2026-12-25 — Fetch policy resolved: dispatch on "idle"/"error" only (option B)

- **Did:** Resolved the refetch policy deferred at step 1; no code yet.
- **Options considered:** (A) dispatch when "not loading" — refetch on every mount, vs (B) dispatch only when "idle"/"error" — one request per session. Criteria: nature of the data (static demo catalog vs live prices), request economy, what option A's pending-over-existing-items demands (two UI states: first load vs refresh-over-list), E2E determinism.
- **Decision & justification:** Option B — student's words: FakeStore is a static demo sample, prices don't change between requests, so freshness isn't a concern; one request per session, data lives in the store across navigation; the thunk `condition` already guards double-fire during "loading", the component adds the idle/error policy; predictable requests are easy to stub and assert in tests. Student also articulated what A would cost: "loading && items empty" vs "loading && items present" as separate UI states plus a background-refresh indicator — and consciously declined to pay it.
- **Concepts explained (pop-up answers):** money rounding lives in the display formatter, not the selector — the selector answers "how much", the formatter answers "how to show money" (currency, separators, 2 decimals); rounding in the selector would split one concern across two layers. Badge on `total === null`: count stays (computed from cart alone), the sum slot shows a neutral dash.
- **TODO:** Step 3 — App skeleton (probe removed, Router + Layout), Header (nav, badge), ProductsPage (zones + cards); CartPage next; theme Context after.

## 2026-12-25 — Step 3 implemented: app skeleton, Header badge, ProductsPage

- **Did:** Probe removed; `App` = Provider + BrowserRouter + Layout (Header + Outlet); routes `/` and `/cart` (CartPage is a placeholder stub for now). Header: NavLinks with active styling, cart badge `{count} · {total | —}`. ProductsPage: policy-B bootstrap, error zone with Retry (`role="alert"`), loading zone, product grid; `ProductCard` (image, title, formatted price, `addToCart` button → stepper with minus disabled at qty 1). Added `makeSelectCartQuantity` factory (+tests), `formatPrice` (Intl.NumberFormat, explicit USD, module-level instance) (+tests), `useBootstrapProducts` hook; smoke test rewritten to role-based skeleton checks.
- **Options considered:** card subscription (whole `selectCartItems` array vs per-id point selector); fetch-effect location (inline in both pages vs shared hook); what the smoke test should prove now.
- **Decision & justification:** Per-id point selector via a `useMemo`-keyed factory — student's words: the point selector returns a primitive; untouched cards fail the `===` comparison and skip re-render; on add-to-cart only the header (its own count) and the added card re-render, the page doesn't (`selectProducts` returns the same reference). An inline closure is fine for a bare selector, but a `createSelector` instance born in render would hold an empty cache — hence the memoized factory. Fetch effect extracted to `useBootstrapProducts` — "what duplicates is the decision, not the syntax": policy B lives in one place so pages can't diverge; the indirection is one cheap jump to a 5-line hook with a speaking name.
- **Concepts explained:** per-item selectors need the memoize-the-factory pattern (a `createSelector` instance created during render never gets cache hits); `Intl.NumberFormat` for currency; float drift is rounded at the display layer, never in the selector.
- **TODO:** CartPage — the join selector (the predicted `createSelector` case), lines with stepper/remove/line-sum, total, empty state; decide CartPage's own error zone (note: the bootstrap hook auto-fetches only on `idle`; `error` recovery is currently manual via ProductsPage's Retry); then theme Context + rationale, persistence, component-test strategy, E2E.

## 2026-12-26 — Step 4 implemented: CartPage with join selector

- **Did:** `selectCartLines` (first `createSelector`): joins `selectCartItems` × `selectProducts` into `CartLine {productId, quantity, title|null, price|null, lineTotal|null}` (+ tests: happy path, empty cart, unloaded products → nulls, unknown id kept as nulls, memoization `toBe`). `CartPage`: empty state first (message + link to products), own error zone with Retry, loading zone, lines list + total with dash placeholder. `QuantityStepper` extracted and reused by `ProductCard` and `CartLineRow`; remove button stays outside the stepper.
- **Options considered:** join selector shape (nullable line fields vs skipping unknown-id lines vs separating UI fallback); CartPage error recovery (own Retry zone vs "go to products" message); stepper duplication vs shared component.
- **Decision & justification:** Join lives in `cartSlice`, inputs are one selector per slice; `total` is not part of the join — student's words: it answers its own primitive question "how much does it cost". Unknown id renders as `#id` + `—` dashes — the same story the total tells via `null`, NaN never happens (guard before multiply). Empty state is answered before any products question — "an empty cart doesn't need prices". CartPage got its own Retry zone — "sending the user to the products page is punishing them with navigation for a network failure"; Retry is the established user-action pattern, the shared thunk `condition` still guards it, policy B is untouched (auto-dispatch only on `idle`). Stepper extracted — two places, one contract.
- **Concepts explained:** `createSelector` memoizes on input references; default `equalityCheck` is `===`.
- **TODO:** articulate the /cart re-render trade-off (join recompute → all line rows re-render on any quantity change) — fine at cart scale vs what N=5000 would demand; then theme Context + written context-vs-store rationale (Features 5–6); cart persistence decision (Feature 7); component-test strategy + coverage; E2E scope decision; README + deploy.
