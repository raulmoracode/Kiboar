// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOLD_DELAY, HOLD_INTERVAL, useHoldRepeat } from "../src/lib/use-hold-repeat";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function pointerDown(button = 0) {
  return { button } as Parameters<ReturnType<typeof useHoldRepeat>["onPointerDown"]>[0];
}

function click(detail: number) {
  return { detail } as Parameters<ReturnType<typeof useHoldRepeat>["onClick"]>[0];
}

describe("the hold repeat", () => {
  it("steps once on a pointer press and ignores the click that follows", () => {
    const action = vi.fn();
    const { result } = renderHook(() => useHoldRepeat(action));

    act(() => result.current.onPointerDown(pointerDown()));
    act(() => result.current.onPointerUp());
    act(() => result.current.onClick(click(1)));

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("steps once on a keyboard click", () => {
    const action = vi.fn();
    const { result } = renderHook(() => useHoldRepeat(action));

    act(() => result.current.onClick(click(0)));

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("repeats while held and stops on release", () => {
    const action = vi.fn();
    const { result } = renderHook(() => useHoldRepeat(action));

    act(() => result.current.onPointerDown(pointerDown()));
    act(() => {
      vi.advanceTimersByTime(HOLD_DELAY - 1);
    });
    expect(action).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    act(() => {
      vi.advanceTimersByTime(HOLD_INTERVAL * 3);
    });
    expect(action).toHaveBeenCalledTimes(4);

    act(() => result.current.onPointerUp());
    act(() => {
      vi.advanceTimersByTime(HOLD_INTERVAL * 3);
    });
    expect(action).toHaveBeenCalledTimes(4);
  });

  it("stops when the pointer leaves the button", () => {
    const action = vi.fn();
    const { result } = renderHook(() => useHoldRepeat(action));

    act(() => result.current.onPointerDown(pointerDown()));
    act(() => result.current.onPointerLeave());
    act(() => {
      vi.advanceTimersByTime(HOLD_DELAY + HOLD_INTERVAL * 3);
    });

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("does nothing while disabled", () => {
    const action = vi.fn();
    const { result } = renderHook(() => useHoldRepeat(action, true));

    act(() => result.current.onPointerDown(pointerDown()));
    act(() => result.current.onClick(click(0)));
    act(() => {
      vi.advanceTimersByTime(HOLD_DELAY + HOLD_INTERVAL * 3);
    });

    expect(action).not.toHaveBeenCalled();
  });
});
