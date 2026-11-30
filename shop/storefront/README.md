# Kiboar storefront

The customer-facing shop, served under `/shop`. It is a separate app from
`web` and from the Medusa backend: they share `@kiboar/design`,
`@kiboar/vite-config` and `@kiboar/tsconfig` from `packages/`, not pages or
components.

**Status: catalogue, product pages, a client-side bag and a checkout shell.**
It lists the products
published in Medusa as vertical cards with a photo, the name and the price. The
catalogue loads in pages, prices follow the Medusa region when one exists, a
failed request can be retried, and each card opens a page for that board with a
gallery of every photo. The bag survives a reload. The checkout screen is a UI
shell: it does not create a Medusa cart, take payment or place an order yet.
There is no account or search.

## Product pages

A card links to `?p=<handle>`, for example `/shop/?p=kb60-hhkb`. The page
reads the `handle` from the URL, loads that product from the Store API and shows
the photo, the name, the price, the description and the variants, with a
quantity control (type a number, or hold `−`/`+` to keep stepping) and an
`Add to bag` button. The button reads `Add N to bag` when the quantity is above
one, and the number is capped at the units in stock. When the board is sold out
or awaiting a restock, the whole control is disabled. When the product metadata has `keyboard_files_url`, a
`Keyboard files on GitHub` button appears below `Add to bag`; a missing or
non-GitHub URL hides it. When `firmware_url` is set, a **Download official
firmware** button appears below the GitHub button. When the product metadata has
`mcu`, `case`, `keys` or `layout`, a circled lime **i** next to the title opens a
**Specifications** dialog with those values. Every page shows a banner under the
header, **Every Kiboar board can be flashed and remapped with Kiboar Studio**,
which links to the public `/studio` page. Below the details, a **More boards**
heading and three other boards link to their pages; the pick is seeded by the
current handle, so the same board always shows the same three. The document title
and description follow the opened product. Unknown handles render a "not
published" state.

Below the `sm` breakpoint (phones), the product image uses a 16:10 frame, the
buttons take the full content width, and **More boards** stays a single vertical
list. The buttons keep the full details-column width on desktop. The catalogue
shows one full-width card per row on phones, then two columns from `sm` and three
from `md`. The card header keeps the title, its status badge and the price on one
row at every width; a long title truncates so the badge and the price never drop
to a second line.

The handle lives in a query string on purpose: the build is static and no host
rewrite is configured yet, so a real `/products/<handle>` path would break on a
reload or a shared link. Moving to a path is a routing decision for the host.

## Catalogue and currency

The catalogue reads the Store API `count` and loads twelve products at a time;
`Load more` appends the next page. A failed catalogue or product request offers
`Try again` without reloading the page. A board whose variants are all sold out
carries a **Sold out** badge next to its name, or **Soon re-stock** in orange
when the product metadata says `restock_status: "soon"`.

The footer links to the shop, the public documentation, the library, the licence,
GitHub, the Studio source and the keyboard-files readme. Shipping, returns,
warranty and legal pages are not published yet; they need the owner's copy.

At boot the storefront reads `/store/regions`. If `VITE_REGION_ID` is set, it
uses that region; otherwise it uses the first published one. The region
`currency_code` selects the price and formats it with the browser locale. With
no regions, it falls back to the currency of the product prices. When Medusa
returns `calculated_price.original_amount` above `calculated_amount` (a price
list or sale), the card, the product page and the bag show the original struck
through in lime and the sale price beside it.

## Bag

The `Bag` control in the top bar opens a drawer on the right; on phones it is a
bottom sheet. Each line has the product photo and name (both link back to the
product), a quantity stepper and the line total. The `−` stops at 1; the red
trash button removes the whole line, whatever the quantity. The number between
the buttons is an input: type a quantity and press Enter or leave the field to
set it. The `+` stops at the units in stock and the line then reads `Only N
left`; adding the same product again never goes past that cap either. Holding
`−` or `+` keeps stepping, and keyboard activation still moves one step per
press.
The footer shows the subtotal and a `Checkout` button that opens `?checkout=1`.
The checkout screen repeats the summary and shows the contact, delivery and
payment sections; payment is not connected and the order action stays disabled.
When the bag is empty, `Browse boards` closes it and returns to the catalogue.

Products are added from their own page, not from the card. The bag is
**client-side only**: it does not create a Medusa cart. It is stored in
`localStorage` under a versioned key so it survives a reload; malformed stored
data is ignored. It closes on Escape, keeps focus inside and returns focus to
the control that opened it.

## Stock

The catalogue request asks for the computed `+variants.inventory_quantity`. A
variant is sold out when it manages inventory, does not allow backorder and has
no quantity left; a `null` quantity (stock not managed) stays available. The
same number caps the bag: a line never goes past the units on hand, and a
variant that allows backorder has no cap. A card
shows a **Sold out** badge when every variant is sold out. When the product also
has `metadata.restock_status: "soon"`, the badge reads **Soon re-stock** in
orange: it is still not purchasable and the add button stays disabled. The
product page shows the same state on the add button. The seeded stock is 100 per
inventory item, so the local catalogue stays available.

When the product metadata has `new_arrival: true` and the board is not sold out,
the card shows a lime **New arrival** badge. A stock state (sold out or restock)
takes priority over it.

When the product metadata has `last_units: true` and the board is not sold out,
the card shows a yellow **Last units** badge. It takes priority over **New
arrival**; a stock state takes priority over both.

## Photos

Each card uses the product's `thumbnail`. The product page shows every image in
the product's `images` gallery, with a thumbnail strip under the main photo; with
no images it falls back to the thumbnail. Upload them in the Medusa admin
(**Products → the product → Media**). Without any image the card renders a
neutral "No photo" panel; no image is invented or bundled.

## Development

From the repository root:

```bash
pnpm install
cp shop/storefront/.env.template shop/storefront/.env.local
# edit .env.local: VITE_MEDUSA_URL and the publishable key
# optional: VITE_REGION_ID to pin one region
pnpm --filter @kiboar/storefront dev        # http://localhost:3001
```

The key is created in the Medusa admin under **Settings → Developer →
Publishable API keys**. Publishable keys are public; they scope the Store API to
one or more sales channels.

The Medusa service must allow this origin. Its `STORE_CORS` includes
`http://localhost:3001` in `.env.template`; add the production origin there too.

## Commands

```bash
pnpm --filter @kiboar/storefront dev
pnpm --filter @kiboar/storefront typecheck
pnpm --filter @kiboar/storefront build
pnpm --filter @kiboar/storefront test:e2e
```

The end-to-end suite builds the storefront, serves the static output and mocks
the Store API with Playwright, so it needs no Medusa or PostgreSQL. The Playwright
browser is installed once with
`pnpm --filter @kiboar/storefront exec playwright install chromium`.

## Deployment

The output is static. It is served under `/shop`, so build with the base path.
A production build fails if the Medusa URL or the publishable key is missing:

```bash
VITE_BASE_PATH=/shop/ \
VITE_MEDUSA_URL=https://shop.example.com \
VITE_MEDUSA_PUBLISHABLE_KEY=pk_live_... \
pnpm --filter @kiboar/storefront build
```

The host must route `/shop` to this build and proxy the Store API separately.
The storefront talks to Medusa over HTTP; it does not import the backend.

## Boundaries

- No imports from `web/` or `software/`. The design base and the Vite setup come
  from `@kiboar/design` and `@kiboar/vite-config`; product pages and cards stay
  in this app.
- No Medusa admin code here. The admin is served by the Medusa application.
- No secrets in the bundle. The publishable key is public by design; anything
  else belongs to the backend.
