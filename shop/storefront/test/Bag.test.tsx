// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Bag } from "../src/components/Bag";
import type { BagItem } from "../src/types/bag";

afterEach(cleanup);

function renderEmptyBag(onBrowse = vi.fn()) {
  const { container } = render(
    <Bag
      items={[]}
      onClose={() => {}}
      onBrowse={onBrowse}
      onIncrease={() => {}}
      onDecrease={() => {}}
      onSetQuantity={() => {}}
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
  limit: null,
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
      onSetQuantity={() => {}}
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

    const original = screen.getByText(/^378/);
    expect(original.className).toContain("line-through");
    expect(original.className).toContain("decoration-lime-300");
    expect(screen.getAllByText(/^298/).length).toBeGreaterThan(0);
  });

  it("has no axe violations", async () => {
    const { container } = renderFilledBag();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it("stops the increase at the units on hand", () => {
    const onIncrease = vi.fn();
    render(
      <Bag
        items={[{ ...item, quantity: 3, limit: 3 }]}
        onClose={() => {}}
        onBrowse={() => {}}
        onIncrease={onIncrease}
        onDecrease={() => {}}
        onSetQuantity={() => {}}
        onRemove={() => {}}
        onOpenProduct={() => {}}
        onCheckout={() => {}}
      />,
    );

    const increase = screen.getByRole("button", { name: "Increase the quantity of Kiboar 60" });
    expect(increase.hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Only 3 left")).toBeTruthy();

    fireEvent.click(increase);
    expect(onIncrease).not.toHaveBeenCalled();
  });

  it("commits a typed quantity, clamped to the stock", () => {
    const onSetQuantity = vi.fn();
    render(
      <Bag
        items={[{ ...item, quantity: 1, limit: 5 }]}
        onClose={() => {}}
        onBrowse={() => {}}
        onIncrease={() => {}}
        onDecrease={() => {}}
        onSetQuantity={onSetQuantity}
        onRemove={() => {}}
        onOpenProduct={() => {}}
        onCheckout={() => {}}
      />,
    );

    const field = screen.getByRole("textbox", { name: "Quantity of Kiboar 60" });
    fireEvent.change(field, { target: { value: "9" } });
    fireEvent.blur(field);

    expect(onSetQuantity).toHaveBeenCalledWith("var_1", 5);
  });

  it("keeps increasing while stock is left", () => {
    const onIncrease = vi.fn();
    render(
      <Bag
        items={[{ ...item, quantity: 1, limit: 3 }]}
        onClose={() => {}}
        onBrowse={() => {}}
        onIncrease={onIncrease}
        onDecrease={() => {}}
        onSetQuantity={() => {}}
        onRemove={() => {}}
        onOpenProduct={() => {}}
        onCheckout={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Increase the quantity of Kiboar 60" }));
    expect(onIncrease).toHaveBeenCalledWith("var_1");
    expect(screen.queryByText(/left$/)).toBeNull();
  });
});
