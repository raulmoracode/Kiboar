import { useHoldRepeat } from "../lib/use-hold-repeat";

/** A stepper button that steps once per tap and keeps stepping while held. */
export function QuantityButton({
  label,
  sign,
  disabled,
  onStep,
  className,
}: {
  label: string;
  sign: string;
  disabled: boolean;
  onStep: () => void;
  className: string;
}) {
  const hold = useHoldRepeat(onStep, disabled);

  return (
    <button type="button" {...hold} disabled={disabled} aria-label={label} className={className}>
      {sign}
    </button>
  );
}
