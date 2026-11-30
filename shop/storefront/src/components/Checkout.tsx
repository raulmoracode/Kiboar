import { formatPrice } from "../lib/api";
import type { BagItem } from "../types/bag";
import { Price } from "./Price";

function fieldClassName(): string {
  return "h-9 w-full rounded border border-white/10 bg-white/[0.02] px-3 text-[13px] text-zinc-200 outline-none transition-colors focus-visible:border-lime-300/60";
}

function labelClassName(): string {
  return "flex flex-col gap-1 text-[10px] tracking-[0.12em] text-zinc-500 uppercase";
}

export function Checkout({ items, onBack }: { items: BagItem[]; onBack: () => void }) {
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price.amount * item.quantity, 0);
  const currency = items[0]?.price.currency_code ?? "eur";

  if (items.length === 0) {
    return (
      <section aria-label="Checkout" className="mx-auto w-full max-w-[640px] py-10 text-center">
        <h1 className="text-[22px] font-medium text-zinc-100">Checkout</h1>
        <p className="mt-3 text-[13px] text-zinc-400">Your bag is empty.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 rounded border border-white/15 px-4 py-2 text-[12px] text-zinc-300 transition-colors hover:border-white/30 hover:text-zinc-100"
        >
          Back to the shop
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Checkout" className="mx-auto w-full max-w-[1100px]">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="kiboar-eyebrow">Kiboar shop</p>
          <h1 className="mt-1 text-[22px] font-medium text-zinc-100">Checkout</h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="kiboar-link text-[12px] text-zinc-400 hover:text-zinc-100"
        >
          Back to the shop
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <fieldset className="kiboar-card p-4">
            <legend className="px-1 text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
              Contact
            </legend>
            <label className={`${labelClassName()} mt-2`} htmlFor="checkout-email">
              Email
              <input
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                className={fieldClassName()}
              />
            </label>
          </fieldset>

          <fieldset className="kiboar-card p-4">
            <legend className="px-1 text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
              Delivery
            </legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className={`${labelClassName()} sm:col-span-2`} htmlFor="checkout-name">
                Full name
                <input
                  id="checkout-name"
                  name="name"
                  autoComplete="name"
                  className={fieldClassName()}
                />
              </label>
              <label className={`${labelClassName()} sm:col-span-2`} htmlFor="checkout-address">
                Address
                <input
                  id="checkout-address"
                  name="address"
                  autoComplete="street-address"
                  className={fieldClassName()}
                />
              </label>
              <label className={labelClassName()} htmlFor="checkout-city">
                City
                <input
                  id="checkout-city"
                  name="city"
                  autoComplete="address-level2"
                  className={fieldClassName()}
                />
              </label>
              <label className={labelClassName()} htmlFor="checkout-postal">
                Postal code
                <input
                  id="checkout-postal"
                  name="postal"
                  autoComplete="postal-code"
                  className={fieldClassName()}
                />
              </label>
              <label className={labelClassName()} htmlFor="checkout-country">
                Country
                <select
                  id="checkout-country"
                  name="country"
                  autoComplete="country"
                  defaultValue="ES"
                  className={fieldClassName()}
                >
                  <option value="ES">Spain</option>
                </select>
              </label>
            </div>
            <p className="mt-3 text-[11px] text-zinc-500">Store pickup. Shipping is free.</p>
          </fieldset>

          <fieldset className="kiboar-card p-4">
            <legend className="px-1 text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
              Payment
            </legend>
            <p className="mt-2 text-[12px] text-zinc-400">Payment is not connected yet.</p>
          </fieldset>

          <button
            type="submit"
            disabled
            className="h-10 w-full cursor-not-allowed rounded bg-zinc-700 text-[12px] font-medium text-zinc-500"
          >
            Place order
          </button>
        </form>

        <aside aria-label="Order summary" className="kiboar-card p-4">
          <h2 className="flex items-baseline justify-between gap-3 text-[13px] font-medium text-zinc-100">
            Order summary
            <span className="font-mono text-[11px] text-lime-300">{count}</span>
          </h2>

          <ul className="mt-4 divide-y divide-white/[0.06]">
            {items.map((item) => (
              <li key={item.variantId} className="flex items-baseline justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-zinc-200">{item.title}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-zinc-600">
                    {item.variantTitle ? `${item.variantTitle} · ` : ""}
                    {item.quantity} ×
                  </p>
                </div>
                <Price
                  price={{
                    amount: item.price.amount * item.quantity,
                    currency_code: item.price.currency_code,
                    ...(typeof item.price.original_amount === "number"
                      ? {
                          original_amount: item.price.original_amount * item.quantity,
                        }
                      : {}),
                  }}
                  className="shrink-0 text-[12px]"
                />
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 border-t border-white/[0.06] pt-4 text-[12px]">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-zinc-500">Subtotal</span>
              <span className="font-mono text-zinc-200">
                {formatPrice({ amount: subtotal, currency_code: currency })}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-zinc-500">Shipping</span>
              <span className="text-zinc-400">Free pickup</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.06] pt-2 text-[13px]">
              <span className="text-zinc-400">Total</span>
              <span className="font-mono text-zinc-100">
                {formatPrice({ amount: subtotal, currency_code: currency })}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
