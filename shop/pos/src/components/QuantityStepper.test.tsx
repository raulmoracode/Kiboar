import { fireEvent, render, screen } from "@testing-library/react-native";

import { QuantityStepper } from "./QuantityStepper";

describe("QuantityStepper", () => {
  it("stops increasing at the units on hand", async () => {
    const onChange = jest.fn();
    await render(<QuantityStepper max={2} onChange={onChange} quantity={2} />);

    const increase = screen.getByRole("button", { name: "Increase quantity" });
    expect(increase).toBeDisabled();

    fireEvent.press(increase);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("increases while there is stock left", async () => {
    const onChange = jest.fn();
    await render(<QuantityStepper max={3} onChange={onChange} quantity={2} />);

    fireEvent.press(screen.getByRole("button", { name: "Increase quantity" }));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("has no cap when the product does not manage stock", async () => {
    const onChange = jest.fn();
    await render(<QuantityStepper max={null} onChange={onChange} quantity={9} />);

    fireEvent.press(screen.getByRole("button", { name: "Increase quantity" }));
    expect(onChange).toHaveBeenCalledWith(10);
  });
});
