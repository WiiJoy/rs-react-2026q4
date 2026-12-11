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

## 2026-12-11 — Slice 1: types, saved-locations reducer & unit tests

- **Did:** Implemented `src/types.ts` (`Units`, `Status`, `Weather`, `SavedLocation` — shape exactly per the task; `SearchState` discriminated union), `src/savedLocations.ts` (`SavedAction` union with camelCase action names, `sameLocation`/`isSaved` natural-key helpers with a `LocationKey` structural subset, `updateItem`, `savedLocationsReducer`), and `src/savedLocations.test.ts` (19 tests). Verified: `vitest run` 20/20 green, `tsc --noEmit` clean, `vite build` passes. Open before commit: oxfmt formatting in `savedLocations.ts`, and an oxlint `max-lines-per-function` warning on the outer test `describe`.
- **Options considered:** initial state of a freshly added item (`status: 'success'` with the weather seeded from the search result vs `idle`/empty weather); action naming (snake_case vs camelCase); where the "already saved" check lives (inline in the component vs an exported pure helper); runtime behavior on an unknown action (open — `default: return state` vs an exhaustiveness check).
- **Decision & justification:** add is only reachable from a successful search, so a new item is born `status: 'success'` with the already-fetched `weather` cached — the list shows real data immediately after saving and after reload; camelCase action names for consistency with the codebase style; `sameLocation`/`isSaved` are exported pure functions next to the reducer, testable without any rendering.
- **Concepts explained:** React's re-render bailout on identical state references (children skip, the dispatching component may still render once); `Object.freeze` in tests to catch reducer mutations; exhaustive switch over a discriminated union; `undefined`-valued keys vs absent keys.
- **TODO:** Run `format:fix` and resolve the lint warning; decide unknown-action runtime behavior; commit slice 1; choose the next slice — persistence via a `useLocalStorage` custom hook and/or the search UI + fetching in `useEffect`.

## 2026-12-11 — Reducer safety net for unknown actions

- **Did:** Added an `assertNever` exhaustiveness helper to `savedLocationsReducer` (`default: return assertNever(action)`); re-ran checks after formatting fixes — `vitest run` 20/20, oxfmt clean, `tsc --noEmit` + `vite build` pass.
- **Options considered:** `default: return state` vs an `assertNever`-style exhaustiveness check. Criteria: what happens at runtime when an unknown action type arrives (undefined state vs a thrown error), whether a missing case for a newly added action is caught at compile time, and how visible the failure is.
- **Decision & justification:** `assertNever(action)` — a silent `default: return state` would swallow the mistake and keep the app running with a silently skipped update, while `assertNever` throws immediately with the exact unhandled action type; a future missing case also becomes a compile-time error, because `action` in the `default` branch stops being `never`.
- **Concepts explained:** exhaustiveness checking via `never`; type narrowing in the `default` branch of a discriminated-union switch; why `error: undefined` is needed in spreads to reset a stale field.
- **TODO:** Commit slice 1; the oxlint `max-lines-per-function` warning on the test file's outer `describe` is still undecided (split it / tune the rule for tests / accept it); propose the next slice.
