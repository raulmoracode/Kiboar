import catalogue from "../boards.json";

/** The schema tag in `boards.json`. */
export const schema = "kiboar.catalog/1";

export type SpecValue = string | number | boolean | readonly string[];

export interface Design {
  /** Repo-relative `kiboar.board/1` definition that Studio reads. */
  definition: string;
  /** GitHub tree URL for the published board files. */
  files: string;
  /** MCU id, as used by the board definition and the registry. */
  mcu: string;
  matrix: { rows: number; cols: number };
  keys: number;
  split: boolean;
}

export type ShopType = "Keyboard" | "Macropad" | "Numpad" | "Encoder";

/** The values the shop seed writes to Medusa; live price and stock stay in Medusa. */
export interface ShopListing {
  /** Storefront handle. It does not have to match the board id. */
  handle: string;
  title: string;
  description: string;
  subtitle: string;
  type: ShopType;
  /** Category handle from the shop taxonomy. */
  category: string;
  tags: readonly string[];
  /** The seed price, in major units. Medusa owns the live price afterwards. */
  price: number;
  currency: string;
  /** File name under `shop/static`. */
  image: string;
  /** Display metadata the storefront and the POS read from the Store API. */
  specs: Readonly<Record<string, SpecValue>>;
}

export interface Keyboard {
  /** Board id. It is also the identity Studio and the registry use. */
  id: string;
  name: string;
  hwRev: number;
  /** The open design; null when the keyboard is sold without a published definition. */
  design: Design | null;
  /** The commercial listing; null when the keyboard is not sold. */
  shop: ShopListing | null;
}

export type PublishedKeyboard = Keyboard & { design: Design };
export type SoldKeyboard = Keyboard & { shop: ShopListing };

export function isPublished(keyboard: Keyboard): keyboard is PublishedKeyboard {
  return keyboard.design !== null;
}

export function isSold(keyboard: Keyboard): keyboard is SoldKeyboard {
  return keyboard.shop !== null;
}

/**
 * Every Kiboar keyboard, in the order the web page and the shop list them.
 * This file is the single list: add a keyboard here, not in a product.
 */
export const keyboards: readonly Keyboard[] = catalogue.keyboards as unknown as readonly Keyboard[];

/** The keyboards with a published `kiboar.board/1` definition; `/keyboards` renders these. */
export const publishedKeyboards: readonly PublishedKeyboard[] = keyboards.filter(isPublished);

/** The keyboards with a commercial listing; the shop seed projects these. */
export const soldKeyboards: readonly SoldKeyboard[] = keyboards.filter(isSold);

export function keyboardById(id: string): Keyboard | undefined {
  return keyboards.find((keyboard) => keyboard.id === id);
}
