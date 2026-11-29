// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { BagItem } from "../components/Bag";
import { Checkout } from "../components/Checkout";
import { formatPrice } from "../lib/api";

const item: BagItem = {
  variantId: "var_1",
  title: "Kiboar 60",
  handle: "kiboar-60",
  thumbnail: null,
  variantTitle: null,
  price: { amount: 149, original_amount: 189, currency_code: "eur" },
  quantity: 2,
};

afterEach(cleanup);

describe("the checkout", () => {
  it("shows the order summary and the sale price", () => {
    render(<Checkout items={[item]} onBack={() => {}} />);

    expect(screen.getByRole("heading", { name: "Checkout" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Order summary/ })).toBeTruthy();
    expect(screen.getByText("Kiboar 60")).toBeTruthy();
    expect(screen.getByText("Payment is not connected yet.")).toBeTruthy();

    const original = screen.getByText(formatPrice({ amount: 378, currency_code: "eur" }));
    expect(original.className).toContain("line-through");
    expect(original.className).toContain("decoration-lime-300");
  });

  it("keeps the order action disabled", () => {
    render(<Checkout items={[item]} onBack={() => {}} />);

    const place = screen.getByRole("button", { name: "Place order" });
    expect(place.hasAttribute("disabled")).toBe(true);
  });

  it("goes back to the shop", () => {
    const onBack = vi.fn();
    render(<Checkout items={[item]} onBack={onBack} />);

    fireEvent.click(screen.getByRole("button", { name: "Back to the shop" }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it("shows the empty state without a form", () => {
    render(<Checkout items={[]} onBack={() => {}} />);

    expect(screen.getByText("Your bag is empty.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Place order" })).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(<Checkout items={[item]} onBack={() => {}} />);

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
