import { readFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

export const KEYBOARD_FILES_KEY = "keyboard_files_url";
export const FIRMWARE_KEY = "firmware_url";

export const PRODUCT_TYPES = ["Keyboard", "Macropad", "Numpad", "Encoder"] as const;

export const PRODUCT_TAGS = [
  "60%",
  "65%",
  "HHKB",
  "Split",
  "Macropad",
  "Numpad",
  "Encoder",
  "Hotswap",
  "Aluminium",
  "USB-C",
  "Arrows",
  "Function row",
  "Media",
] as const;

export interface CategorySeed {
  name: string;
  handle: string;
  rank: number;
  children?: CategorySeed[];
}

export const CATEGORY_TREE: CategorySeed[] = [
  {
    name: "Boards",
    handle: "boards",
    rank: 0,
    children: [
      {
        name: "Keyboards",
        handle: "keyboards",
        rank: 0,
        children: [
          { name: "60%", handle: "keyboards-60", rank: 0 },
          { name: "65%", handle: "keyboards-65", rank: 1 },
          { name: "Split", handle: "keyboards-split", rank: 2 },
        ],
      },
      { name: "Macropads", handle: "macropads", rank: 1 },
      { name: "Numpads", handle: "numpads", rank: 2 },
      { name: "Encoders", handle: "encoders", rank: 3 },
    ],
  },
];

/** A catalogue entry flattened into the values `createProductsWorkflow` needs. */
export interface SeedProduct {
  handle: string;
  title: string;
  description: string;
  subtitle: string;
  type: (typeof PRODUCT_TYPES)[number];
  category: string;
  tags: (typeof PRODUCT_TAGS)[number][];
  metadata: Record<string, unknown>;
  price: number;
  currency: string;
  image: string;
}

const catalogueSchema = z.object({
  schema: z.literal("kiboar.catalog/1"),
  keyboards: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().min(1),
      hwRev: z.number().int().positive(),
      design: z
        .object({
          definition: z.string().min(1),
          files: z.string().regex(/^https:\/\//),
          mcu: z.string().min(1),
          matrix: z.object({
            rows: z.number().int().positive(),
            cols: z.number().int().positive(),
          }),
          keys: z.number().int().positive(),
          split: z.boolean(),
        })
        .nullable(),
      shop: z
        .object({
          handle: z.string().regex(/^[a-z0-9-]+$/),
          title: z.string().min(1),
          description: z.string().min(1),
          subtitle: z.string().min(1),
          type: z.enum(PRODUCT_TYPES),
          category: z.string().min(1),
          tags: z.array(z.enum(PRODUCT_TAGS)).min(1),
          price: z.number().positive(),
          currency: z.string().regex(/^[a-z]{3}$/),
          image: z.string().min(1),
          specs: z.record(
            z.string(),
            z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]),
          ),
        })
        .nullable(),
    }),
  ),
});

export type CatalogueKeyboard = z.infer<typeof catalogueSchema>["keyboards"][number];

const CATEGORY_HANDLES = new Set<string>();
for (const category of CATEGORY_TREE) {
  const stack = [category];
  while (stack.length) {
    const current = stack.pop();
    if (!current) continue;
    CATEGORY_HANDLES.add(current.handle);
    stack.push(...(current.children ?? []));
  }
}

/**
 * The catalogue lives in `packages/catalog/boards.json`; the seed reads it at
 * runtime so Medusa's TypeScript build never has to compile a file outside
 * `shop/`.
 */
export const CATALOGUE_PATH = path.resolve(
  process.cwd(),
  "..",
  "packages",
  "catalog",
  "boards.json",
);

export async function loadCatalogue(): Promise<readonly CatalogueKeyboard[]> {
  let raw: string;

  try {
    raw = await readFile(CATALOGUE_PATH, "utf8");
  } catch {
    throw new Error(
      `The board catalogue was not found at ${CATALOGUE_PATH}. Run the seed from shop/.`,
    );
  }

  const parsed = catalogueSchema.parse(JSON.parse(raw));
  return parsed.keyboards;
}

export function toSeedProduct(board: CatalogueKeyboard): SeedProduct | null {
  const shop = board.shop;

  if (!shop) {
    return null;
  }

  if (!CATEGORY_HANDLES.has(shop.category)) {
    throw new Error(
      `The catalogue entry "${board.id}" uses an unknown category "${shop.category}".`,
    );
  }

  return {
    handle: shop.handle,
    title: shop.title,
    description: shop.description,
    subtitle: shop.subtitle,
    type: shop.type,
    category: shop.category,
    tags: [...shop.tags],
    metadata: {
      ...shop.specs,
      ...(board.design ? { [KEYBOARD_FILES_KEY]: board.design.files } : {}),
    },
    price: shop.price,
    currency: shop.currency,
    image: shop.image,
  };
}

export function toSeedProducts(boards: readonly CatalogueKeyboard[]): SeedProduct[] {
  return boards.map(toSeedProduct).filter((product): product is SeedProduct => product !== null);
}
