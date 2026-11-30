import { docs, repository } from "@kiboar/links";

import type { Product } from "../types/product";

export const products: readonly Product[] = [
  {
    name: "Keyboards",
    href: "/keyboards",
    line: "The open board definitions.",
    key: "k",
    internal: true,
  },
  {
    name: "Library",
    href: "/library",
    line: "The official KiCad parts.",
    key: "i",
    internal: true,
  },
  {
    name: "Studio",
    href: "/studio",
    line: "Flash and configure.",
    key: "b",
    internal: true,
  },
  {
    name: "Shop",
    href: "/shop",
    line: "Buy one assembled.",
    key: "o",
    // The storefront is not deployed and checkout is not connected.
    disabled: true,
  },
  {
    name: "Docs",
    href: docs,
    line: "Install, build and flash.",
    key: "a",
    // The docs domain has no deployment yet.
    disabled: true,
  },
  {
    name: "GitHub",
    href: repository,
    line: "The repository.",
    key: "r",
  },
];

export function productForKey(key: string): Product | undefined {
  return products.find((product) => product.key === key.toLowerCase());
}
