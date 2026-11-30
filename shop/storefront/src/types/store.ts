export interface Price {
  amount: number;
  currency_code: string;
  /** The price before a Medusa price list or sale, when one applies. */
  original_amount?: number | null;
}

export interface CalculatedPrice {
  calculated_amount: number;
  original_amount?: number | null;
  currency_code: string;
}

export interface Variant {
  id: string;
  title: string;
  prices?: Price[];
  calculated_price?: CalculatedPrice | null;
  manage_inventory?: boolean;
  allow_backorder?: boolean;
  inventory_quantity?: number | null;
}

export interface ProductImage {
  id: string;
  url: string;
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  description: string | null;
  thumbnail: string | null;
  metadata?: Record<string, unknown> | null;
  images?: ProductImage[];
  variants?: Variant[];
}

export interface Region {
  id: string;
  name: string;
  currency_code: string;
}

export interface ProductPage {
  products: Product[];
  count: number;
}
