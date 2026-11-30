import { describe, expect, it } from "vitest";

import {
  CATEGORY_TREE,
  KEYBOARD_FILES_KEY,
  loadCatalogue,
  PRODUCT_TAGS,
  PRODUCT_TYPES,
  toSeedProducts,
} from "../src/lib/catalog";
import type { CategorySeed } from "../src/types/catalog";

function categoryHandles(): Set<string> {
  const handles = new Set<string>();
  const stack: CategorySeed[] = [...CATEGORY_TREE];

  while (stack.length) {
    const category = stack.pop();
    if (!category) continue;
    handles.add(category.handle);
    stack.push(...(category.children ?? []));
  }

  return handles;
}

describe("the catalogue projection", () => {
  it("turns every listed keyboard into a product with a commerce block", async () => {
    const catalogue = await loadCatalogue();
    const products = toSeedProducts(catalogue);

    expect(products).toHaveLength(catalogue.filter((keyboard) => keyboard.shop !== null).length);
    expect(products.map((product) => product.handle)).toEqual([
      "kb60-hhkb",
      "macropad-6",
      "kb65",
      "kb-split",
      "kb-numpad",
      "kb-encoder",
    ]);
  });

  it("keeps the prices and images the store publishes", async () => {
    const products = toSeedProducts(await loadCatalogue());

    expect(products.map((product) => product.price)).toEqual([189, 59, 199, 219, 79, 149]);
    expect(products.map((product) => product.image)).toEqual([
      "1795471428861-kiboar-60.png",
      "1795471429050-kiboar-macropad.png",
      "1795471429421-kiboar-65.png",
      "1795471429236-kiboar-split.png",
      "1795471429610-kiboar-numpad.png",
      "1795471429809-kiboar-encoder.png",
    ]);
  });

  it("uses only types, categories and tags the shop declares", async () => {
    const categories = categoryHandles();
    const products = toSeedProducts(await loadCatalogue());

    for (const product of products) {
      expect(PRODUCT_TYPES).toContain(product.type);
      expect(categories.has(product.category)).toBe(true);

      for (const tag of product.tags) {
        expect(PRODUCT_TAGS).toContain(tag);
      }
    }
  });

  it("derives the keyboard files link from the published design", async () => {
    const catalogue = await loadCatalogue();
    const products = toSeedProducts(catalogue);

    for (const keyboard of catalogue) {
      const product = products.find((candidate) => candidate.handle === keyboard.shop?.handle);
      if (!product) continue;

      expect(product.metadata[KEYBOARD_FILES_KEY]).toBe(keyboard.design?.files);
    }
  });

  it("keeps the display specs the storefront reads", async () => {
    const products = toSeedProducts(await loadCatalogue());
    const hhkb = products.find((product) => product.handle === "kb60-hhkb");

    expect(hhkb?.metadata).toMatchObject({
      mcu: "RP2040 Zero",
      keys: 61,
      matrix: "5 × 14",
      layout: "HHKB",
      form_factor: "60%",
    });
  });
});
