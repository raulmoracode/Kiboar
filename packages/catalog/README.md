# @kiboar/catalog

The single list of Kiboar keyboards. Adding a keyboard is one edit here; the
web site and the shop seed read the same entry.

## What it owns

`boards.json` carries one entry per keyboard with three kinds of data:

- **Identity** — `id` (the board id Studio and the registry use), `name` and
  `hwRev`.
- **Design** — the `kiboar.board/1` definition, the GitHub tree URL, the MCU,
  the matrix, the key count and whether the board is split. It is `null` when
  the keyboard is sold without a published definition.
- **Shop listing** — handle, copy, type, category, tags, the seed price and
  currency, the image under `shop/static` and the display specs. It is `null`
  when the keyboard is not sold.

The module also exports the typed entries and the filters the consumers use:
`keyboards`, `publishedKeyboards`, `soldKeyboards`, `keyboardById`,
`isPublished` and `isSold`.

## Consumers

| Consumer | Reads | Result |
| --- | --- | --- |
| `web` | `publishedKeyboards` | `/keyboards` renders one card per open design |
| `shop/seed.ts` | `soldKeyboards` (through the JSON) | Products, prices, images and metadata in Medusa |
| storefront and POS | the Store API | They inherit the seeded products; no code change |

Studio does not read this package. It reads `software/boards` and
`software/registry/index.json`, which stay the electrical and runtime truth.
A test keeps the catalogue and the registry aligned.

## Adding a keyboard

1. Add the entry to `boards.json`. Use `"design": null` if there is no published
   definition yet, `"shop": null` if it is not sold, and a unique `id` and
   `shop.handle`.
2. If it has a design, add the definition under `software/boards/<id>/` and the
   `software/registry/index.json` entry. The catalogue test fails until they
   match.
3. Run `pnpm --filter @kiboar/catalog test` and the web and shop checks.

For a published board, `design.files` must be
`https://github.com/raulmoracode/Kiboar/tree/main/<definition directory>`.

## Ownership boundaries

- **Medusa owns live price and stock.** `shop.price` is only the value the seed
  writes when it creates the product; the seed never updates an existing price.
  Change a live price in the Medusa admin, not here.
- **Do not rename or delete a product in the admin** without updating the
  catalogue: the handle is the identity both sides share. Deleting from the
  catalogue does not delete the Medusa product; the seed is additive.
- **The catalogue is not the shop catalogue.** It is brand reference data, not
  a screen, a component or a runtime data layer.

## Boundaries

- Data and types only: no React, no fetch, no build step.
- It does not import `web`, `shop`, `docs`, `software` or the library.
- Versions of test tooling come from the root `catalog` block.
