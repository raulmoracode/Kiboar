import type { Price } from "./store";

export interface BagItem {
  variantId: string;
  title: string;
  handle: string;
  thumbnail: string | null;
  variantTitle: string | null;
  price: Price;
  quantity: number;
  /** Units the shop can sell of this variant; `null` means no cap. */
  limit: number | null;
}
