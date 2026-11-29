// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Bag, type BagItem } from "../components/Bag";
import { formatPrice } from "../lib/api";

afterEach(cleanup);

function renderEmptyBag(onBrowse = vi.fn()) {
  const { container } = render(
    <Bag
      items={[]}
      onClose={() => {}}
      onBrowse={onBrowse}
      onIncrease={() => {}}
      onDecrease={() => {}}
      onRemove={() => {}}
      onOpenProduct={() => {}}
      onCheckout={() => {}}
    />,
  );

  return { onBrowse, container };
}

const item: BagItem = {
  variantId: "var_1",
  title: "Kiboar 60",
  handle: "kiboar-60",
  thumbnail: null,
  variantTitle: null,
  price: { amount: 149, original_amount: 189, currency_code: "eur" },
  quantity: 2,
};

function renderFilledBag() {
  const onCheckout = vi.fn();
  const { container } = render(
    <Bag
      items={[item]}
      onClose={() => {}}
      onBrowse={() => {}}
      onIncrease={() => {}}
      onDecrease={() => {}}
      onRemove={() => {}}
      onOpenProduct={() => {}}
      onCheckout={onCheckout}
    />,
  );

  return { onCheckout, container };
}

describe("the empty bag", () => {
  it("offers browsing the boards and opening Kiboar Studio", () => {
    const { onBrowse } = renderEmptyBag();

    expect(screen.getByText("Your bag is empty.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Browse boards" }));
    expect(onBrowse).toHaveBeenCalledTimes(1);

    const studio = screen.getByRole("link", {
      name: /Control your keyboard with Kiboar Studio/,
    });
    expect(studio.getAttribute("href")).toBe("https://kiboar.raulmoracode.com/studio");
    expect(studio.getAttribute("target")).toBe("_blank");
    expect(studio.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("has no axe violations", async () => {
    const { container } = renderEmptyBag();

    const results = await axe.run(container, {
      // jsdom has no layout engine, so axe cannot compute contrast.
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe("the filled bag", () => {
  it("opens checkout and shows the sale price", () => {
    const { onCheckout } = renderFilledBag();

    fireEvent.click(screen.getByRole("button", { name: "Checkout" }));
    expect(onCheckout).toHaveBeenCalledOnce();

    expect(screen.queryByText(/Demo bag/)).toBeNull();

    const original = screen.getByText(formatPrice({ amount: 378, currency_code: "eur" }));
    expect(original.className).toContain("line-through");
    expect(original.className).toContain("decoration-lime-300");
    expect(
      screen.getAllByText(formatPrice({ amount: 298, currency_code: "eur" })).length,
    ).toBeGreaterThan(0);
  });

  it("has no axe violations", async () => {
    const { container } = renderFilledBag();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
