# @kiboar/catalog

The single editorial list of Kiboar keyboards. The web site and the shop seed
read it; the entry decides whether a board is published and whether it is sold.
Studio reads the bundled definitions and registry described below.

## What it owns

`boards.json` carries one entry per keyboard with three kinds of data:

- **Identity** — `id` (the board id Studio and the registry use), `name` and
  `hwRev`.
- **Design** — the `kiboar.board/1` definition, the GitHub tree URL, the MCU,
  the matrix, the key count and whether the board is split. It is `null` when
  the keyboard is sold without a published definition.
- **Shop listing** — handle, copy, type, category, tags, the seed price and
  currency, the seed image file name and the display specs. It is `null` when
  the keyboard is not sold.

The module also exports the typed entries and the filters the consumers use:
`keyboards`, `publishedKeyboards`, `soldKeyboards`, `keyboardById`,
`isPublished` and `isSold`.

## Consumers

| Consumer | Reads | Change visible after |
| --- | --- | --- |
| `web` | `publishedKeyboards` | the next web deploy |
| `shop/src/scripts/seed.ts` | `packages/catalog/boards.json` through `shop/src/lib/catalog.ts` | the next `seed` run |
| storefront and POS | the Store API | the product exists in Medusa |
| Studio | the generated registry and `software/boards` | the next Studio release |

Studio does not read this package. It reads `software/boards` and
`software/registry/index.json`, which stay the electrical and runtime truth. The
registry board list is generated from the catalogue; a test fails when it is
stale.

## Publishing a keyboard

One logical change per branch. Keep this order: the catalogue test reads the
definition and the registry, and the seed reads the catalogue.

### 1. Add the hardware files

Commit the board under `keyboards/<id>/rev<rev>/`, following
[`keyboards/README.md`](../../keyboards/README.md): a `README.md` with the
licence, `hardware/` with the KiCad project and fabrication outputs, and
`firmware/` with the QMK/VIA configuration. Commit the files; they are published
when they are in the repository. Firmware binaries belong in a GitHub release,
not in the shop.

### 2. Add the Studio definition

Add `software/boards/<id>/rev<rev>.json` with the `kiboar.board/1` schema:
`board_id`, `name`, `hw_rev`, `mcu`, `matrix`, `pins`, `keys`, `layers`, `split`,
`encoders` and `display`. This is what Studio reads to flash the board; the key
matrix is authored here.

### 3. Generate the registry entry

Run the generator; do not edit `software/registry/index.json` by hand:

```bash
pnpm --filter @kiboar/catalog registry
pnpm --filter @kiboar/catalog registry:check
```

The generator adds `board_id`, `hw_rev`, `definition`, `files_url` and
`shop_url` for every published design, and preserves `mcus` and `firmware`. The
catalogue test fails when the committed file is stale.

### 4. Add the catalogue entry

Add one entry to `boards.json`:

- `id` must equal `board_id`; `hwRev` must equal `hw_rev`.
- `design.definition` is the repo-relative path to `rev<rev>.json`.
- `design.files` is the GitHub tree URL of `keyboards/<id>/rev<rev>` when that
  directory exists, and of the definition directory otherwise. The test enforces
  which one applies.
- `shop.handle` is the storefront handle. It does not have to match `id`:
  `split-4x6` is sold as `kb-split`.
- `shop.price` is the **seed** price, not the live one.

Use `"design": null` for a keyboard that is sold without a published design, and
`"shop": null` for a design that is not sold. Every entry must have a design, a
shop listing, or both; the test rejects an entry with neither.

### 5. Add the image

For local development, put the product image in `shop/static/` and use its file
name as `shop.image`. That directory is gitignored because the admin writes
uploads there; the existing seed images are tracked exceptions, not a rule.

Production uses the Medusa file service or object storage: upload the image in
the admin and let the product reference the uploaded URL. The seed image is only
the local default, so this remains the one manual, visual step.

### 6. Open the pull request

Run the checks for the products the change touches:

```bash
pnpm --filter @kiboar/catalog test
pnpm --filter @kiboar/catalog registry:check
pnpm --filter @kiboar/web typecheck
pnpm --filter @kiboar/web test
pnpm --filter @kiboar/web build
pnpm --filter @kiboar/shop typecheck
pnpm --filter @kiboar/shop test
pnpm --filter @kiboar/shop build
pnpm lint
```

The catalogue test checks the definition, the generated registry, unique ids
and handles, the files URL and the commerce values.

### 7. Publish after the merge

```text
deploy the web build              → /keyboards
pnpm --filter @kiboar/shop seed   → Medusa → storefront and POS
Studio release                    → the bundled registry
```

`seed` needs PostgreSQL. No code changes are needed in `web`, `docs`,
`storefront`, `POS` or Studio.

## Where a new keyboard appears

| Surface | Source | Visible |
| --- | --- | --- |
| `/keyboards` | `publishedKeyboards` at build | the next web deploy |
| storefront | the Store API | the next seed |
| POS | the Store API, POS channel | the next seed |
| Studio | the bundled registry | the next Studio release |
| docs and library | not involved | — |
| GitHub | the committed files | as soon as the pull request merges |

The clocks are different on purpose: the web is static, Studio works offline,
and the shop owns price and stock.

## Partial cases

| You want | `design` | `shop` | Appears in |
| --- | --- | --- | --- |
| Sell it and publish the design | the entry | the listing | all surfaces |
| Sell it without a published design | `null` | the listing | storefront and POS |
| Publish the design without selling it | the entry | `null` | `/keyboards` and Studio |
| A new revision of an existing board | `hwRev` bumped, `rev<rev>.json` added | the same product | `/keyboards` and Studio; the shop keeps the same SKU |

If the revision is a different product, use a new `id` and `shop.handle` instead.

## Ownership boundaries

- **Medusa owns live price and stock.** `shop.price` is only the value the seed
  writes when it creates the product; the seed never updates an existing price.
  Change a live price in the Medusa admin, not here.
- **Live copy and photos belong to Medusa too.** The seed creates the product
  with the catalogue values; after that, edit the product in the admin.
- **Do not rename or delete a product in the admin** without updating the
  catalogue: the handle is the identity both sides share. Deleting from the
  catalogue does not delete the Medusa product; the seed is additive.
- **The catalogue is not the shop catalogue.** It is brand reference data, not
  a screen, a component or a runtime data layer.

## Boundaries

- Data and types only: no React, no fetch, no build step.
- It does not import `web`, `shop`, `docs`, `software` or the library.
- Versions of test tooling come from the root `catalog` block.
