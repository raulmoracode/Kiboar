import { useCallback, useEffect, useRef } from "react";

/** How long the control must stay pressed before it starts repeating. */
export const HOLD_DELAY = 400;
/** Time between steps once the repeat is running. */
export const HOLD_INTERVAL = 90;

/**
 * Repeats `action` while a control is held. A short tap runs it once on
 * release; a hold starts after `HOLD_DELAY` and the release does not add a
 * second step.
 */
export function useRepeat(action: () => void) {
  const delay = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);
  const repeated = useRef(false);

  const stop = useCallback(() => {
    if (delay.current !== null) {
      clearTimeout(delay.current);
      delay.current = null;
    }

    if (repeat.current !== null) {
      clearInterval(repeat.current);
      repeat.current = null;
    }
  }, []);

  useEffect(() => stop, [stop]);

  return {
    onPressIn: () => {
      stop();
      repeated.current = false;
      delay.current = setTimeout(() => {
        repeated.current = true;
        action();
        repeat.current = setInterval(action, HOLD_INTERVAL);
      }, HOLD_DELAY);
    },
    onPressOut: stop,
    onPress: () => {
      if (repeated.current) {
        repeated.current = false;
        return;
      }

      action();
    },
  };
}
