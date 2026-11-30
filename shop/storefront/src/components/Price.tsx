import { formatPrice } from "../lib/api";
import type { Price as PriceValue } from "../types/store";

export function Price({ price, className = "" }: { price: PriceValue | null; className?: string }) {
  if (!price) {
    return <span className={`font-mono ${className}`}>—</span>;
  }

  const original = price.original_amount;

  if (typeof original !== "number" || !Number.isFinite(original) || original <= price.amount) {
    return <span className={`font-mono ${className}`}>{formatPrice(price)}</span>;
  }

  return (
    <span className={`inline-flex items-baseline gap-1.5 font-mono ${className}`}>
      <span className="text-zinc-500 line-through decoration-lime-300 decoration-2">
        {formatPrice({ amount: original, currency_code: price.currency_code })}
      </span>
      <span className="text-zinc-100">{formatPrice(price)}</span>
    </span>
  );
}
