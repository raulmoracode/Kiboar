# AGENTS.md — shop

This file covers the Medusa application in `shop/`. Read the root
[`AGENTS.md`](../AGENTS.md) first: the Git, licensing and repository-wide rules
there apply here.

## What this product is

The commercial surface of the Kiboar brand: it sells assembled keyboards. Three
applications live here: a Medusa v2 service with the Store API and the admin
dashboard (`@kiboar/shop`), the storefront in `shop/storefront`
(`@kiboar/storefront`), a static Vite app that reads the Store API over HTTP,
and the POS in `shop/pos` (`@kiboar/pos`), an Expo/React Native app for staff
that uses the Admin API. None is the public site; `web/` is.

Buying is a convenience, not a lock-in: the library and the documentation must
let anyone build the same board, so the shop never gates the design.

## Layout

- `medusa-config.ts` — database and CORS configuration, read from `.env`.
- `src/api/` — custom API routes.
- `src/scripts/` — CLI scripts; `seed.ts` configures the store identity, the
  region and VAT, tax-inclusive prices, the sales channels, stock location,
  shipping options, publishable keys, the product taxonomy and the Kiboar
  boards.
- `src/lib/catalog.ts` — reads the shared board catalogue, validates it and
  flattens the sold entries into the product values the seed writes.
- `src/admin/` — admin routes, widgets and custom fields (the Sales register and
  the product keyboard-files field).
- `src/workflows/hooks/` — workflow hooks; the product update hook persists the
  keyboard-files and firmware fields into product metadata.
- `pgadmin/servers.json` — the local pgAdmin connection to the compose database.
- `storefront/` — the customer-facing Vite app, served under `/shop`.
- `pos/` — the Expo/React Native POS; it is not part of `medusa build`
  (the Medusa `tsconfig.json` excludes it) and has its own `shop-pos` CI workflow.
- `.env.template` — the variables a local `.env` needs. Never commit `.env`.

## Rules

- **One workspace.** There is no `shop/pnpm-workspace.yaml` and no
  `shop/package-lock.json`. Dependencies resolve through the root lockfile.
- **The hoisting config is load-bearing.** The root `.npmrc` hoists
  `@medusajs/*`, `@tanstack/react-query`, `react-i18next` and
  `react-router-dom`. Removing those entries breaks the admin.
- **The build must not need a database.** `medusa build` is what CI runs; keep
  it that way. `dev`, `start` and `db:migrate` may require PostgreSQL.
- **The seed projects the board catalogue.** The single list of keyboards is
  `packages/catalog/boards.json` (`@kiboar/catalog`). `src/lib/catalog.ts`
  validates it and `src/scripts/seed.ts` turns every entry with a `shop` block
  into a product; the taxonomy lives in `src/lib/catalog.ts` too. Products,
  photos and the seed prices come from there; regions and the two sales
  channels stay in the seed. Do not reintroduce hardcoded catalogues or photos
  in the storefront or the POS. The seed must stay idempotent and must not run
  during `medusa build`. Medusa owns live price and stock after the seed: change
  those in the admin, not in the catalogue.
- **The keyboard files and firmware are product data.** They live in
  `metadata.keyboard_files_url` and `metadata.firmware_url`, are edited from the
  product **Edit Product** form and are read by the storefront. The seed derives
  `keyboard_files_url` from the catalogue's published design and preserves an
  admin edit; the firmware field stays admin-owned. The firmware upload uses the
  Medusa admin upload API and stores the local `/static/<id>` path; the
  storefront resolves it against the Store API origin. Do not hardcode a board
  URL or firmware file in the storefront. The local file provider writes to
  `shop/static` (ignored by git); production needs object storage.
- **The storefront bag is client-side.** It is stored in `localStorage` under a
  versioned key and does not create a Medusa cart. The `Checkout` screen is a UI
  shell: it shows the summary and the form sections but does not take payment or
  place an order. Do not document it as a working purchase flow.
- **The storefront is separate from `web`.** `shop/storefront` is its own Vite
  app; do not import `web/` or `software/` code into it. Both front ends share
  `@kiboar/design`, `@kiboar/vite-config`, `@kiboar/tsconfig` and
  `@kiboar/links`, not screens.
- **The POS is a staff surface.** `shop/pos` reads the catalogue from the Store
  API with a publishable key scoped to the POS sales channel, and uses the Admin
  API for the authenticated operations (login and checkout). It never carries a
  secret key. Its non-secret configuration uses `EXPO_PUBLIC_*`; the staff
  session token is stored in the device keychain, and the email and password are
  never persisted.
- **The POS palette is shared.** Import `kiboarColors` from
  `@kiboar/design/tokens`; do not copy hex values into `shop/pos`. Only POS
  spacing, typography and layout belong in the app's theme file.
- **No secrets.** `.env` stays local; `.env.template` carries placeholders only.

## Commands

```bash
cp shop/.env.template shop/.env       # once, then edit it
pnpm --filter @kiboar/shop build
pnpm --filter @kiboar/shop typecheck
pnpm --filter @kiboar/shop dev        # needs PostgreSQL
pnpm --filter @kiboar/shop db:migrate
pnpm --filter @kiboar/shop seed       # needs PostgreSQL; idempotent

cp shop/storefront/.env.template shop/storefront/.env.local
pnpm --filter @kiboar/storefront dev        # http://localhost:3001
pnpm --filter @kiboar/storefront build

cp shop/pos/.env.template shop/pos/.env.local
pnpm --filter @kiboar/pos start
pnpm --filter @kiboar/pos web          # browser preview
pnpm --filter @kiboar/pos typecheck
pnpm --filter @kiboar/pos test
```

## Before a PR

- `pnpm lint` passes (Biome covers `shop/`).
- `pnpm --filter @kiboar/shop build` passes without a database.
- `pnpm install --frozen-lockfile` is clean when dependencies changed.
- Paste the real command output in the pull request, and say that `dev` was not
  run if there is no database.

## Labels

| Label | When |
| --- | --- |
| `product:shop` | Every issue or pull request that touches `shop/` |
| Exactly one `type:*` from [`../LABELS.md`](../LABELS.md) | Matches the title prefix |

If the change also touches `web`, the library, the docs or Studio, add that
product's label too. Do not use `area:*` for new work.

## Git

Follow the root `AGENTS.md`: issue → branch → pull request, with
`feat/<issue>-<slug>` or `fix/<issue>-<slug>` and a Conventional Commit.
