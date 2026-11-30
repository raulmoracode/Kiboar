// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductCard } from "../src/components/ProductCard";
import type { Product, Variant } from "../src/types/store";

const product: Product = {
  id: "prod_1",
  title: "Kiboar 60",
  handle: "kiboar-60",
  description: null,
  thumbnail: null,
  variants: [{ id: "var_1", title: "Default", prices: [{ amount: 189, currency_code: "eur" }] }],
};

const soldOut: Variant = {
  id: "var_1",
  title: "Default",
  prices: [{ amount: 189, currency_code: "eur" }],
  manage_inventory: true,
  allow_backorder: false,
  inventory_quantity: 0,
};

afterEach(cleanup);

describe("the product card", () => {
  it("links to the product and opens it in place", () => {
    const onOpen = vi.fn();
    render(<ProductCard product={product} currency="eur" onOpen={onOpen} />);

    const link = screen.getByRole("link", { name: /Kiboar 60/ });
    expect(link.getAttribute("href")).toBe("?p=kiboar-60");

    fireEvent.click(link);
    expect(onOpen).toHaveBeenCalledWith("kiboar-60");
  });

  it("explains a product without a photo", () => {
    render(<ProductCard product={product} onOpen={() => {}} />);

    expect(screen.getByText("No photo")).toBeTruthy();
  });

  it("marks a product as sold out when every variant is sold out", () => {
    const { container } = render(
      <ProductCard product={{ ...product, variants: [soldOut] }} onOpen={() => {}} />,
    );

    const badge = screen.getByText("Sold out");
    const link = screen.getByRole("link", { name: /Kiboar 60/ });

    expect(badge.tagName).toBe("SPAN");
    expect(link.contains(badge)).toBe(true);
    expect(container.querySelectorAll("a")).toHaveLength(1);
  });

  it("shows soon re-stock instead of sold out when the metadata says so", () => {
    render(
      <ProductCard
        product={{
          ...product,
          metadata: { restock_status: "soon" },
          variants: [soldOut],
        }}
        onOpen={() => {}}
      />,
    );

    const badge = screen.getByText("Soon re-stock");
    expect(badge.className).toContain("text-orange-300");
    expect(screen.queryByText("Sold out")).toBeNull();
  });

  it("shows the new arrival badge in Kiboar green", () => {
    render(
      <ProductCard product={{ ...product, metadata: { new_arrival: true } }} onOpen={() => {}} />,
    );

    const badge = screen.getByText("New arrival");
    expect(badge.className).toContain("text-lime-300");
    expect(badge.className).toContain("bg-lime-300/10");
  });

  it("shows last units in yellow and lets it win over new arrival", () => {
    render(
      <ProductCard
        product={{
          ...product,
          metadata: { last_units: true, new_arrival: true },
        }}
        onOpen={() => {}}
      />,
    );

    const badge = screen.getByText("Last units");
    expect(badge.className).toContain("text-yellow-300");
    expect(badge.className).toContain("bg-yellow-300/10");
    expect(screen.queryByText("New arrival")).toBeNull();
  });

  it("lets a stock state win over new arrival", () => {
    render(
      <ProductCard
        product={{
          ...product,
          metadata: { new_arrival: true },
          variants: [soldOut],
        }}
        onOpen={() => {}}
      />,
    );

    expect(screen.getByText("Sold out")).toBeTruthy();
    expect(screen.queryByText("New arrival")).toBeNull();
  });

  it("does not mark a product with stock as sold out", () => {
    render(
      <ProductCard
        product={{ ...product, variants: [{ ...soldOut, inventory_quantity: 4 }] }}
        onOpen={() => {}}
      />,
    );

    expect(screen.queryByText("Sold out")).toBeNull();
  });

  it("does not mark a product without variants as sold out", () => {
    render(<ProductCard product={{ ...product, variants: [] }} onOpen={() => {}} />);

    expect(screen.queryByText("Sold out")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <ProductCard product={product} currency="eur" onOpen={() => {}} />,
    );

    const results = await axe.run(container, {
      // jsdom has no layout engine, so axe cannot compute contrast.
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
