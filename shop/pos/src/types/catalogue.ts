export interface StorePrice {
  amount: number;
  currency_code: string;
}

export interface StoreVariant {
  id: string;
  title: string;
  prices?: StorePrice[];
  inventory_quantity?: number | null;
  manage_inventory?: boolean | null;
  allow_backorder?: boolean | null;
}

export interface StoreProduct {
  id: string;
  title: string;
  thumbnail?: string | null;
  metadata?: Record<string, unknown> | null;
  variants?: StoreVariant[];
}

/** The one state a catalogue tile may show. Stock states win over marketing ones. */
export type CatalogueBadge = "sold-out" | "restock" | "last-units" | "new-arrival";

/** A product variant the cashier can add to the cart. */
export interface CatalogueItem {
  variantId: string;
  productId: string;
  title: string;
  /** Medusa v2 returns prices in major units: 149 is €149.00. */
  unitAmount: number;
  currency: string;
  thumbnail: string | null;
  /** The variant cannot be sold: no stock and no backorder allowed. */
  soldOut: boolean;
  /** Units on hand; `null` when the variant does not manage stock or allows backorder. */
  stock: number | null;
  badge: CatalogueBadge | null;
}
