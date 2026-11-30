# Architecture

Kiboar is a keyboard brand. It designs keyboards, sells them assembled and
publishes the library and the board definitions so anyone can build, repair and
customise their own. The repository holds the five products that make both paths
work; they are built and shipped separately and share a repository and a review
flow, not a runtime.

## Products

| Product | Path | Built with | What it is |
| --- | --- | --- | --- |
| Shop | `shop/` | Medusa 2, Vite, Expo/React Native, Node, PostgreSQL | The commercial surface: a static storefront, the Medusa service and the POS app; checkout is not connected yet |
| Web | `web/` | Vite 8, React 19, the Tailwind 4 base from `@kiboar/design` | The public front door that brings the brand together |
| KiCad library | `library/symbols/`, `library/footprints/`, `library/3dmodels/`, `library/lib-table-files/`, `library/pcm/`, `library/tools/` | KiCad 10, Python standard library | The official library, published so anyone can design and build a board |
| Kiboar Studio | `software/` | Tauri 2, React, TypeScript, Rust | Manages a Kiboar board: detects, flashes and (after 0.1) remaps it, bought or self-built |
| Documentation | `docs/` | Astro 7, Fumadocs, React | How to install the library, use the components and what the licences allow |

## Boundaries

- **Buying and building are both first-class.** `shop/` is the commercial
  surface, not the source of truth. The library, the docs and Studio must work
  for a board that was never bought.
- **The published design is not gated by the shop.** No product may require an
  order, an account or a running shop to install the library, flash a board or
  read the docs.
- **Published today:** the library, the board definitions in `software/boards`
  and the source of the five products. The rest of the hardware release is
  planned; do not present it as already available.
- **The official hardware lives in `keyboards/`.** One directory per board and
  revision, with its own README, licence, KiCad project and firmware notes. The
  board definitions Studio reads stay in `software/boards/`; moving them is a
  separate change. The directory is the published home and starts empty: do not
  claim a keyboard file exists until it is there.
- **The board catalogue lives in `packages/catalog`.** `boards.json` is the
  single list of Kiboar keyboards: identity, the published design summary and
  the initial shop listing. `web` reads it at build time and renders
  `/keyboards` from the entries that have a design;
  `shop/src/scripts/seed.ts` projects the entries that have a shop listing into
  Medusa, and the storefront and the POS read Medusa at runtime.
  `software/boards` stays the electrical truth and
  `software/registry/index.json` is generated from the catalogue; the tests fail
  when either drifts. Medusa owns live price and stock after the seed.
- **The library lives in `library/`.** For a clone install, the KiCad path
  variable `KIBOAR_ROOT` points at `<clone>/library` and `KIBOAR_3DMODELS` at
  `$KIBOAR_ROOT/3dmodels`; the library tables and model paths reference them.
  The PCM builder does not read those variables: it resolves paths from the
  ZIP's own install root. The PCM ZIP keeps `symbols/`, `footprints/` and
  `3dmodels/` at its internal root, so PCM consumers are unaffected.
- **`docs`, `software`, `web` and `shop` are the JavaScript workspace.** The root
  `pnpm-workspace.yaml` includes `docs`, `software/app`, `software/packages/*`,
  `packages/*`, `web`, `shop`, `shop/storefront` and `shop/pos`. There is one
  lockfile at the root.
- **The library is not an npm package.** It is a KiCad asset collection with
  Python tooling. Turborepo does not run its checks; the library has its own CI
  workflow and its own `pnpm library` script at the root.
- **Studio does not import the library at runtime.** It consumes its own board
  definitions (`software/boards`), registry and schema. The connection to the
  library is conceptual: boards are built with Kiboar components.
- **Rust is outside Turborepo.** `software/Cargo.toml` is a Cargo workspace for
  the Tauri shell and the pure crates. `cargo` runs in its own CI job.
- **The docs site is static.** It has no server, no database and no runtime
  dependency on the library; its generated pages come from
  `library/tools/gen_docs.py` and are committed.
- **`web` and `shop` are separate apps that share packages, not screens.**
  `web` is a static Vite app with no server. `shop` holds three applications: the
  Medusa service (Store API and admin, PostgreSQL), the storefront
  (`shop/storefront`), a static Vite app that reads the Store API over HTTP, and
  the POS (`shop/pos`), an Expo/React Native app that uses the Admin API as a
  staff member.
  The four front ends — `web`, the storefront, the POS and Studio — use
  `@kiboar/design` for the base CSS and colour tokens. Web, the storefront and
  Studio also take `@kiboar/vite-config` for the Vite plugins and ports and
  `@kiboar/tsconfig` for their compiler options, from `packages/`; the POS keeps
  its Expo configuration. Web, the storefront and the docs site also use
  `@kiboar/links` for the canonical repository, site and release URLs. Web and
  the shop seed also read `@kiboar/catalog`, the single list of keyboards; that
  is brand reference data, not a product's data layer. Studio adds its Tauri
  overrides in its own Vite config. They do not import each
  other's pages or components, and the storefront talks to the Store API over
  HTTP.
- **The shop build does not need a database.** `medusa build` compiles the
  server and the admin in CI; only `dev`, `start` and `db:migrate` need
  PostgreSQL.

## Agent instructions

The repository's agent files and label policy:

- [`AGENTS.md`](AGENTS.md) — the repository; its Git, licensing and
  repository-wide rules apply everywhere.
- [`library/AGENTS.md`](library/AGENTS.md) — the KiCad library.
- [`docs/AGENTS.md`](docs/AGENTS.md) — the documentation site.
- [`software/AGENTS.md`](software/AGENTS.md) — Kiboar Studio.
- [`web/AGENTS.md`](web/AGENTS.md) — the public site.
- [`shop/AGENTS.md`](shop/AGENTS.md) — the Medusa application.
- [`LABELS.md`](LABELS.md) — the repository label scheme.

Read the root file first, then `LABELS.md` and the product file for the area
being changed. A product file adds commands and boundaries; it does not replace
the root rules.

## Workspace

```text
package.json            root scripts and Turbo
pnpm-workspace.yaml     docs, software/app, software/packages/*, packages/*, web, shop, shop/storefront, shop/pos
pnpm-lock.yaml          one lockfile
turbo.json              build, typecheck, test, dev
.npmrc                  hoisting Medusa needs on pnpm
library/                KiCad assets, tools, PCM and library tables
docs/                   kiboar-docs
software/app/           @kiboar/studio
software/packages/core/ @kiboar/core
software/crates/        Rust, outside Turbo
software/Cargo.toml     Cargo workspace
packages/design/        @kiboar/design (base CSS and tokens)
packages/links/         @kiboar/links (canonical repository and site URLs)
packages/catalog/       @kiboar/catalog (the single list of Kiboar keyboards)
packages/tsconfig/      @kiboar/tsconfig
packages/vite-config/   @kiboar/vite-config
brand/                  the square app icon and README mark
web/                    @kiboar/web
shop/                   @kiboar/shop (Medusa)
shop/storefront/        @kiboar/storefront
shop/pos/               @kiboar/pos (Expo/React Native)
keyboards/              official board files, one directory per board and revision
```

Shared versions live in the `catalog` block of `pnpm-workspace.yaml`. React,
TypeScript, Tailwind, Zod and their types are declared once; a package uses
`"catalog:"` instead of repeating a range. This is how the workspace prevents
version drift; Turborepo is the task runner, not the version manager.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm install` | Install the whole JavaScript workspace once |
| `pnpm build` | Build every workspace package with a `build` script through Turbo (docs, Studio, web, shop and the storefront) |
| `pnpm typecheck` | Typecheck every workspace package with a `typecheck` script (core, docs, Studio, web, shop, storefront and POS) |
| `pnpm test` | Run every workspace package's tests (core, docs, Studio, web, shop, storefront and POS) |
| `pnpm dev` / `pnpm dev:all` | Start every server product and the PostgreSQL container from `shop/.env`; print every local URL and stop the stack on Ctrl+C |
| `pnpm dev:web` | Start the web dev server only |
| `pnpm dev:docs` | Start the docs dev server only |
| `pnpm dev:shop` | Start PostgreSQL, Medusa, the storefront and the POS |
| `pnpm dev:api` | Start PostgreSQL and Medusa |
| `pnpm dev:storefront` | Start PostgreSQL, Medusa and the storefront |
| `pnpm dev:pos` | Start PostgreSQL, Medusa and the POS |
| `pnpm dev:studio` | Start the desktop Studio application |
| `pnpm dev:stop` | Stop the dev servers from any terminal, including processes a closed terminal orphaned; the PostgreSQL container keeps running |
| `pnpm library` | Run every KiCad library check |
| `pnpm test:rust` | Run the Rust unit tests |
| `pnpm check` | Library + JavaScript + Rust checks |

The `dev` commands print only the local URL table; each service writes its
output to `.dev-logs/<service>.log`. Use `pnpm --silent dev` when the pnpm
script banner is not wanted.

## Versions

| Product | Version | Source of truth |
| --- | --- | --- |
| KiCad library | `1.0.0` | `library/pcm/metadata.json` and `CHANGELOG.md` |
| Board schema | `kiboar.board/1` | `software/packages/core/src/schema` |
| Registry | `kiboar.registry/1` | `software/registry/index.json` |
| Studio | `0.1.0` | `software/app/package.json` and `software/app/src-tauri/tauri.conf.json` |
| Documentation | `0.1.0` | `docs/package.json`; the site has no release tag and is built to deploy from `main`, but it is not live yet |
| Web | not versioned | `web/package.json` has no version; the static build is meant to deploy from `main`, and no host is configured yet |
| Shop | `0.1.0` | `shop/package.json` and the pinned Medusa version |
| Firmware | `0.x` | Reported by the board over HID; independent of the app |

The products do not share one version number. A library patch does not force a
Studio release, and a Studio change does not force a PCM release. JavaScript
packages that ship together can share a version later through Changesets; they
do not share it with the KiCad library.

## Deployment

One domain, three web surfaces, plus the library and the desktop app. The table
describes the intended routing; none of the three web surfaces is deployed
today, and `kiboar.raulmoracode.com` has no Vercel deployment. The Studio 0.1.0
release is the only published artefact.

| Surface | URL | Hosting |
| --- | --- | --- |
| Web | `https://kiboar.raulmoracode.com/` | Static Vite build from `web/dist` |
| Docs | `https://kiboar.raulmoracode.com/docs` and `/es/docs` | Static Astro build from `docs/dist` |
| Shop | `https://kiboar.raulmoracode.com/shop` | Medusa service: Node and PostgreSQL |
| Library | GitHub releases and the repository | PCM ZIP |
| Studio | Desktop | macOS bundle, not a web surface |

- **Library:** `python3 library/tools/build_pcm.py` produces the PCM ZIP;
  releases are attached to a GitHub release.
- **Web:** the root of the brand domain, `/studio`, `/library` and
  `/keyboards`. `pnpm --filter @kiboar/web build` produces a static `dist/`; the
  host serves it at `/` and falls back to `index.html` for the product routes
  and the client-side 404 so a reload works.
- **Documentation:** Vercel, project Root Directory `docs`. Vercel detects the
  pnpm workspace and installs from the repository root. `docs/vercel.json`
  builds with `cd .. && pnpm turbo run build --filter=kiboar-docs` and publishes
  `dist`. It owns the `/docs` prefix; Spanish lives at `/es/docs`.
- **Shop:** two parts under `/shop`. The storefront is a static Vite build from
  `shop/storefront`; build it with `VITE_BASE_PATH=/shop/` so its assets resolve
  under the prefix. The Medusa service provides the Store API and the admin and
  needs Node and PostgreSQL. The host serves the storefront at `/shop` and routes
  the Store API to Medusa; the backend cannot run on a static host. Medusa serves
  its API and its admin from the same process, so the proxy must keep those paths
  consistent.
- **Studio:** a desktop application. It is not deployed to Vercel and has no
  web build target.

Routing rules for the domain: `/` belongs to `web`, `/docs/*` to the docs
build, and `/shop/*` to the shop (the storefront build, with the Store API
proxied to Medusa). A single static project cannot own all three; whichever host
owns the domain needs explicit rewrites or a proxy, and the prefixes must not
collide.

## Licensing

The library is a mixed MIT and CC BY-SA collection, documented in `NOTICE`. The
documentation and Studio are MIT. No firmware source is published in this
repository yet; when it is, firmware based on QMK must keep GPL-2.0 and ship
with its source. The boundaries are directory boundaries: a third-party licence
in the library does not change the licence of `software/`, and the app must not
copy library assets into its bundle without attribution.
