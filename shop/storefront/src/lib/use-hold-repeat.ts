import { type MouseEvent, type PointerEvent, useCallback, useEffect, useRef } from "react";

/** How long the control must stay pressed before it starts repeating. */
export const HOLD_DELAY = 400;
/** Time between steps once the repeat is running. */
export const HOLD_INTERVAL = 90;

/**
 * Keeps running an action while a button is held. A pointer press steps once
 * immediately, then repeats after `HOLD_DELAY`; the click that follows the
 * release is ignored so a tap never steps twice. A keyboard click has no
 * pointer press and still steps once.
 */
export function useHoldRepeat(action: () => void, disabled = false) {
  const delay = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);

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

  const start = useCallback(() => {
    if (disabled) {
      return;
    }

    stop();
    delay.current = setTimeout(() => {
      repeat.current = setInterval(action, HOLD_INTERVAL);
    }, HOLD_DELAY);
  }, [action, disabled, stop]);

  return {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0 || disabled) {
        return;
      }

      action();
      start();
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: stop,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      // A keyboard click has detail 0; a pointer click already stepped on press.
      if (disabled || event.detail !== 0) {
        return;
      }

      action();
    },
  };
}
