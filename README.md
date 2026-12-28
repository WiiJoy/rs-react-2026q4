# Mini-shop

A small shop built for Task 3 of the RS School React course: a product catalog (FakeStore API), a
cart with quantities and totals that survives reloads, and a light/dark theme.

**Live:** https://wiijoy-state-management.netlify.app
**Decision log:** [CHANGELOG.md](./CHANGELOG.md) — every choice in this task was made explicitly
and logged with its justification.

## Stack

Vite + React 19 + TypeScript · Redux Toolkit (store) · React Context (theme) · React Router ·
Vitest + React Testing Library · Playwright.

## Run it

```sh
pnpm install
pnpm dev         # dev server
pnpm test        # unit/component tests
pnpm coverage    # unit tests + coverage (statements/lines >= 80%)
pnpm e2e         # Playwright journeys against the production build
pnpm lint        # Oxlint
pnpm build       # type-check + production build
```

> First E2E run: `pnpm exec playwright install chromium` downloads the browser once.

## Why the theme is Context, but the cart is a store

Context has no selective subscriptions: the context value is compared as a whole, so every
consumer re-renders on any change. The theme changes rarely (one click) and is read by many
components — the "re-render everyone" price is paid rarely, so Context fits. The cart changes on
every click, and different components need different slices of it: the badge needs the count,
each product card needs only its own quantity, a cart row needs its line. One Context for the
cart would re-render the whole product grid on every "Add"; in the store, `useSelector` lets each
component subscribe to exactly its piece and skip re-render when its slice is untouched.

The attribute approach shrinks the Context consumer count further: the provider's effect writes
`data-theme` onto `<html>`, and the rest of the app is themed by CSS variables outside React —
the only React consumer is the header toggle button.

The same logic shapes what is _derived_: the cart stores only `{productId, quantity}` pairs;
count, totals and joined lines are selectors over cart × products. One source of truth, no
duplicated price copies to go stale.

## Other decisions in brief

- **Cart persistence:** a `createListenerMiddleware` writes the cart to localStorage after cart
  actions; the store reads it back at creation via `preloadedState`, and stale ids are dropped
  when the catalog arrives.
- **Fetch policy:** the catalog is fetched once per session (dispatch on idle/error only) —
  FakeStore is a static demo sample, freshness is not a concern.
- **Routing:** React Router `BrowserRouter` — two routes (`/`, `/cart`), familiar from the
  previous task. Deep links are served by the Netlify SPA fallback (see `netlify.toml`).

The full options-considered trail lives in [CHANGELOG.md](./CHANGELOG.md).

## About this repo

This repo is the Task 3 starter of the RS School React course: [`docs/TASK.md`](./docs/TASK.md) is
the assignment, [`docs/`](./docs/) holds the curated theory, and [`AGENTS.md`](./AGENTS.md)
describes the AI-coaching contract the work was done under.
