/** A destination in the web navigation and the letter that opens it. */
export interface Product {
  name: string;
  href: string;
  line: string;
  /** Letter of "Kiboar" that opens the product. */
  key: string;
  /** True when the destination lives in this app and opens in the same tab. */
  internal?: boolean;
  /** True when the destination is not live yet; the link renders as unavailable. */
  disabled?: boolean;
}
