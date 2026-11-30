import type { Buyer } from "./buyer";

export type SalesChannelKind = "online" | "pos" | "other";
export type SalesPaymentMethod = "stripe_link" | "cash" | "other";

export interface Sale {
  id: string;
  display_id: number | null;
  created_at: string;
  status: string;
  total: number;
  currency_code: string;
  channel: SalesChannelKind;
  channel_name: string;
  payment_method: SalesPaymentMethod;
}

export interface SalesPage {
  sales: Sale[];
  count: number;
  limit: number;
  offset: number;
}

export interface CashSale {
  id: string;
  display_id: number | null;
  total: number;
  currency_code: string;
  payment_method: "cash";
}

export interface CashSaleInput {
  items: { variantId: string; quantity: number }[];
  buyer: Buyer;
}
