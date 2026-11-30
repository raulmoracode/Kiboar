import { act, renderHook } from "@testing-library/react-native";

import { HOLD_DELAY, HOLD_INTERVAL, useRepeat } from "../src/lib/use-repeat";

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("the hold repeat", () => {
  it("steps once on a short tap", async () => {
    const action = jest.fn();
    const { result } = await renderHook(() => useRepeat(action));

    await act(async () => {
      result.current.onPressIn();
      result.current.onPressOut();
      result.current.onPress();
    });

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("waits for the delay, then repeats until the release", async () => {
    const action = jest.fn();
    const { result } = await renderHook(() => useRepeat(action));

    await act(async () => result.current.onPressIn());
    await act(async () => {
      jest.advanceTimersByTime(HOLD_DELAY - 1);
    });
    expect(action).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(action).toHaveBeenCalledTimes(1);

    await act(async () => {
      jest.advanceTimersByTime(HOLD_INTERVAL * 3);
    });
    expect(action).toHaveBeenCalledTimes(4);

    await act(async () => {
      result.current.onPressOut();
      result.current.onPress();
    });
    await act(async () => {
      jest.advanceTimersByTime(HOLD_INTERVAL * 3);
    });
    expect(action).toHaveBeenCalledTimes(4);
  });
});
