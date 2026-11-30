import { fireEvent, render, screen } from "@testing-library/react-native";

import { QuantityStepper } from "../src/components/QuantityStepper";

describe("QuantityStepper", () => {
  it("disables increase at the units on hand", async () => {
    await render(
      <QuantityStepper
        max={2}
        onDecrease={jest.fn()}
        onIncrease={jest.fn()}
        onSet={jest.fn()}
        quantity={2}
      />,
    );

    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  });

  it("disables decrease at one", async () => {
    await render(
      <QuantityStepper
        max={null}
        onDecrease={jest.fn()}
        onIncrease={jest.fn()}
        onSet={jest.fn()}
        quantity={1}
      />,
    );

    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
  });

  it("steps once per tap", async () => {
    const onIncrease = jest.fn();
    const onDecrease = jest.fn();
    await render(
      <QuantityStepper
        max={3}
        onDecrease={onDecrease}
        onIncrease={onIncrease}
        onSet={jest.fn()}
        quantity={2}
      />,
    );

    fireEvent.press(screen.getByRole("button", { name: "Increase quantity" }));
    fireEvent.press(screen.getByRole("button", { name: "Decrease quantity" }));

    expect(onIncrease).toHaveBeenCalledTimes(1);
    expect(onDecrease).toHaveBeenCalledTimes(1);
  });
});
