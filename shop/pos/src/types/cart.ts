export interface CartLine {
  id: string;
  title: string;
  unitAmount: number;
  currency: string;
  quantity: number;
  thumbnail?: string | null;
  /** Units on hand; `null` when the product has no stock cap. */
  limit: number | null;
}
