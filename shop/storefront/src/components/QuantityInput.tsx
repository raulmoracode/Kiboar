import { useEffect, useState } from "react";
import { clampQuantity } from "../lib/quantity";

/**
 * A quantity field that keeps what is being typed and only commits a valid
 * value: Enter or leaving the field, clamped to `1..max`. A cleared or broken
 * entry falls back to the current quantity.
 */
export function QuantityInput({
  value,
  max,
  label,
  onCommit,
  className = "",
}: {
  value: number;
  /** Units on hand; `null` means no cap. */
  max: number | null;
  label: string;
  onCommit: (quantity: number) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function commit() {
    const capped = clampQuantity(draft, value, max);

    setDraft(String(capped));
    onCommit(capped);
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      value={draft}
      onChange={(event) => setDraft(event.target.value.replace(/\D/g, ""))}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          commit();
          event.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}
