import { site } from "@kiboar/links";
import { useEffect, useRef } from "react";
import { formatPrice, imageUrl, type Price as PriceValue } from "../lib/api";
import { useHoldRepeat } from "../lib/use-hold-repeat";
import { Price } from "./Price";
import { productHref } from "./ProductCard";
import { QuantityInput } from "./QuantityInput";

export interface BagItem {
  variantId: string;
  title: string;
  handle: string;
  thumbnail: string | null;
  variantTitle: string | null;
  price: PriceValue;
  quantity: number;
  /** Units the shop can sell of this variant; `null` means no cap. */
  limit: number | null;
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4">
      <path
        d="M4 7h16M10 7V5.5A1.5 1.5 0 0 1 11.5 4h1A1.5 1.5 0 0 1 14 5.5V7M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7M10 11v5M14 11v5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A stepper button that keeps stepping while it is held. */
function QuantityButton({
  label,
  sign,
  disabled,
  onStep,
}: {
  label: string;
  sign: string;
  disabled: boolean;
  onStep: () => void;
}) {
  const hold = useHoldRepeat(onStep, disabled);

  return (
    <button
      type="button"
      {...hold}
      disabled={disabled}
      aria-label={label}
      className="grid size-6 place-items-center text-[13px] leading-none text-zinc-500 transition-colors hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-30"
    >
      {sign}
    </button>
  );
}

export function Bag({
  items,
  onClose,
  onBrowse,
  onIncrease,
  onDecrease,
  onSetQuantity,
  onRemove,
  onOpenProduct,
  onCheckout,
}: {
  items: BagItem[];
  onClose: () => void;
  onBrowse: () => void;
  onIncrease: (variantId: string) => void;
  onDecrease: (variantId: string) => void;
  onSetQuantity: (variantId: string, quantity: number) => void;
  onRemove: (variantId: string) => void;
  onOpenProduct: (handle: string) => void;
  onCheckout: () => void;
}) {
  const panel = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const node = panel.current;
    node?.focus();
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close.current();
        return;
      }

      if (event.key !== "Tab" || !node) {
        return;
      }

      const focusable = node.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        return;
      }

      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  const count = items.reduce((total, item) => total + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price.amount * item.quantity, 0);
  const currency = items[0]?.price.currency_code ?? "eur";

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Bag">
      <button
        type="button"
        aria-label="Close the bag"
        onClick={onClose}
        className="bag-overlay absolute inset-0 bg-black/60"
      />
      <aside
        ref={panel}
        tabIndex={-1}
        className="bag-panel absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-xl border-t border-white/10 bg-[var(--kiboar-surface)] outline-none sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-none sm:border-t-0 sm:border-l"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <h2 className="flex items-baseline gap-2 text-[15px] font-medium text-zinc-100">
            Bag
            {count > 0 ? (
              <span className="font-mono text-[11px] text-lime-300">{count}</span>
            ) : null}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the bag"
            className="grid size-8 place-items-center rounded-full text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-100"
          >
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-12 text-center">
            <p className="text-[13px] text-zinc-400">Your bag is empty.</p>
            <button
              type="button"
              onClick={onBrowse}
              className="rounded border border-white/15 px-4 py-2 text-[12px] text-zinc-300 transition-colors hover:border-white/30 hover:text-zinc-100"
            >
              Browse boards
            </button>
            <a
              href={`${site}/studio`}
              target="_blank"
              rel="noopener noreferrer"
              className="kiboar-link text-[11px] text-zinc-400 hover:text-zinc-200"
            >
              Control your keyboard with Kiboar Studio
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5">
              {items.map((item) => {
                const image = imageUrl(item.thumbnail);

                return (
                  <li
                    key={item.variantId}
                    className="grid grid-cols-[56px_minmax(0,1fr)_auto] gap-3 py-4"
                  >
                    <a
                      href={productHref(item.handle)}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                          return;
                        }
                        event.preventDefault();
                        onOpenProduct(item.handle);
                      }}
                      className={`aspect-[4/3] w-[60px] self-center overflow-hidden rounded p-1 ${
                        image ? "bg-[#e8e5de]" : "bg-white/[0.02]"
                      }`}
                    >
                      {image ? (
                        <img src={image} alt="" className="h-full w-full object-contain" />
                      ) : (
                        <span className="grid h-full w-full place-items-center text-[7px] tracking-[0.1em] text-zinc-600 uppercase">
                          No photo
                        </span>
                      )}
                    </a>

                    <div className="min-w-0">
                      <a
                        href={productHref(item.handle)}
                        onClick={(event) => {
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                            return;
                          }
                          event.preventDefault();
                          onOpenProduct(item.handle);
                        }}
                        className="block truncate text-[13px] text-zinc-100 transition-colors hover:text-lime-200"
                      >
                        {item.title}
                      </a>
                      {item.variantTitle ? (
                        <p className="mt-0.5 font-mono text-[10px] text-zinc-600">
                          {item.variantTitle}
                        </p>
                      ) : null}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="inline-flex items-center rounded border border-white/10">
                          <QuantityButton
                            disabled={item.quantity === 1}
                            label={`Decrease the quantity of ${item.title}`}
                            onStep={() => onDecrease(item.variantId)}
                            sign="−"
                          />
                          <QuantityInput
                            className="w-7 bg-transparent text-center font-mono text-[11px] text-zinc-300 outline-none"
                            label={`Quantity of ${item.title}`}
                            max={item.limit}
                            onCommit={(quantity) => onSetQuantity(item.variantId, quantity)}
                            value={item.quantity}
                          />
                          <QuantityButton
                            disabled={item.limit !== null && item.quantity >= item.limit}
                            label={`Increase the quantity of ${item.title}`}
                            onStep={() => onIncrease(item.variantId)}
                            sign="+"
                          />
                        </div>
                        {item.limit !== null && item.quantity >= item.limit ? (
                          <span className="font-mono text-[10px] text-zinc-600">
                            {item.limit === 1 ? "Only 1 left" : `Only ${item.limit} left`}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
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
                        className="text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() => onRemove(item.variantId)}
                        aria-label={`Remove ${item.title} from the bag`}
                        className="grid size-7 place-items-center rounded text-red-400/80 transition-colors hover:bg-red-500/10 hover:text-red-300"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-white/[0.07] px-5 py-4">
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-zinc-500">Subtotal</span>
                <span className="font-mono text-zinc-100">
                  {formatPrice({ amount: total, currency_code: currency })}
                </span>
              </div>
              <button
                type="button"
                onClick={onCheckout}
                className="mt-4 h-10 w-full rounded bg-zinc-100 text-[12px] font-medium text-[var(--kiboar-bg)] transition-colors hover:bg-lime-200"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
