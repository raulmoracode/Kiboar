export type SalesChannelKind = "online" | "pos" | "other";
export type SalesPaymentMethod = "stripe_link" | "cash" | "other";

export interface SalesOrderSource {
  id: string;
  display_id?: number | null;
  created_at?: string | Date | null;
  status?: string | null;
  total?: number | null;
  currency_code?: string | null;
  metadata?: Record<string, unknown> | null;
  sales_channel?: {
    name?: string | null;
    metadata?: Record<string, unknown> | null;
  } | null;
  payment_collections?: Array<{
    payments?: Array<{ provider_id?: string | null } | null> | null;
    payment_sessions?: Array<{ provider_id?: string | null } | null> | null;
  } | null> | null;
}

export interface SaleRow {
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
