# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — State model & state tool for the saved-locations collection

- **Did:** Agreed on the state model before any code: `query` and `units` live in the search panel as local state; `SearchState` (a discriminated union on `status`) and the `saved: SavedLocation[]` collection live in `App`. Dropped two out-of-scope ideas from the first sketch: a confirm dialog on clicking the already-active saved location, and a full-screen loader for per-item refetches (per-item indicators instead, since `SavedLocation.status` is per item).
- **Options considered:** `useState` vs `useReducer` for the saved collection + per-item fetch lifecycle. Criteria: how add/remove/refetch stay consistent as the collection grows, how the `idle → loading → success/error` lifecycle is expressed per item, and how the update logic can be unit-tested in isolation. Reading: `docs/hooks.md` → _Basic Hooks_ (`useState`) and _Advanced Hooks_ (`useReducer`); `TASK.md` Feature 4.
- **Decision & justification:** `useReducer` for the saved collection — all transitions (add/remove/refetch) go through one pure function, the updated item is located by `id`, and the reducer gets its own isolated unit test. `useState` everywhere else (query, units, search result).
- **Concepts explained:** UI states vs React state atoms; discriminated unions for state modeling; per-item fetch lifecycle on `SavedLocation.status`.
- **TODO:** Decide how to handle `tempC` for imperial units (the `SavedLocation` shape is fixed by the task); decide where the item `id` comes from and how the "already saved" indicator matches items; then start the first implementation slice.

## 2026-12-11 — Temperature storage for per-location units

- **Did:** Settled how `SavedLocation.weather.tempC` relates to per-location `units` — no changes to the stored shape. Also settled `query` as a plain `string` (empty string instead of `null`).
- **Options considered:** (a) store a canonical Celsius value in `tempC` and convert to °F at render time; (b) store whatever the API returned in the location's units under a renamed/generalized field; (c) store both values. Criteria: conformance to the `SavedLocation` shape fixed by the task, single source of truth for one item's temperature, where the conversion logic lives and who calls it, rendering an item with `units: 'imperial'`.
- **Decision & justification:** Option (a) — always request and store Celsius in `tempC`, convert at display time through a single `formatTemperature` applied when rendering an item with `units: 'imperial'`. `SavedLocation` stays identical to the task spec, one item has exactly one temperature value, and conversion is isolated in one function called only at render.
- **Concepts explained:** canonical stored data vs presentation formatting; single source of truth.
- **TODO:** Decide duplicate-save protection (UI `disabled` on the button vs a reducer-level uniqueness check); agree on the first implementation slice.

## 2026-12-11 — Duplicate-save protection & reducer action vocabulary

- **Did:** No code yet — locked the reducer design before implementation: the layered duplicate-save guard, the `SavedAction` vocabulary, and the first implementation slice (types + reducer + unit tests, no UI).
- **Options considered:** UI-only `disabled` on the save button vs a reducer-level uniqueness check vs both. Criteria: what each layer actually guarantees, what happens when "add" arrives from a non-UI source (test, another handler, future refactor), what is unit-testable without render/clicks, and what the reducer does on a rejected duplicate.
- **Decision & justification:** Both layers, with distinct roles — the UI shows the "already saved" affordance (visual convenience), the reducer enforces uniqueness by `latitude + longitude + units` regardless of where the action comes from (data-integrity guarantee). On a rejected duplicate or an unknown `id`, the reducer returns the **same state reference**, not a copy: no redundant re-render of the subtree and strict `toBe` reference-identity assertions in tests.
- **Concepts explained:** layered invariants (UX affordance vs authoritative state check); reference identity of state in reducers.
- **TODO:** Implement slice 1: types (`Units`, `Status`, `SavedLocation`, `Weather`, `SearchState`), the `SavedAction` union (`add` / `remove` / `refetch_start` / `refetch_success` / `refetch_error`), the reducer (add with duplicate check, remove, refetch transitions, no-op on unknown id), and unit tests per action including no-op cases; settle the initial `status`/`weather` of a freshly added item; make the first commit.
