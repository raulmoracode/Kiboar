import { fireEvent, render, screen } from "@testing-library/react-native";

import type { CatalogueItem } from "@/types/catalogue";
import { ProductTile } from "../src/components/ProductTile";

const item: CatalogueItem = {
  variantId: "var_1",
  productId: "prod_1",
  title: "Kiboar 60% HHKB",
  unitAmount: 189,
  currency: "eur",
  thumbnail: null,
  soldOut: false,
  stock: null,
  badge: null,
};

describe("ProductTile", () => {
  it("adds an available product to the sale", async () => {
    const onAdd = jest.fn();
    await render(<ProductTile item={item} onAdd={onAdd} />);

    fireEvent.press(screen.getByRole("button", { name: "Add Kiboar 60% HHKB to cart" }));

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("shows a sold-out product and refuses to add it", async () => {
    const onAdd = jest.fn();
    await render(
      <ProductTile item={{ ...item, soldOut: true, badge: "sold-out" }} onAdd={onAdd} />,
    );

    expect(screen.getByText("Sold out")).toBeTruthy();
    expect(screen.queryByText("+")).toBeNull();

    const tile = screen.getByRole("button", { name: "Kiboar 60% HHKB is sold out" });
    fireEvent.press(tile);

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("shows the restock state instead of sold out", async () => {
    await render(
      <ProductTile item={{ ...item, soldOut: true, badge: "restock" }} onAdd={jest.fn()} />,
    );

    expect(screen.getByText("Soon re-stock")).toBeTruthy();
    expect(screen.queryByText("Sold out")).toBeNull();
    expect(screen.queryByText("+")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Kiboar 60% HHKB is out of stock, re-stock soon" }),
    ).toBeTruthy();
  });

  it("shows one marketing badge and keeps the product addable", async () => {
    const onAdd = jest.fn();
    await render(<ProductTile item={{ ...item, badge: "last-units" }} onAdd={onAdd} />);

    expect(screen.getByText("Last units")).toBeTruthy();
    fireEvent.press(screen.getByRole("button", { name: "Add Kiboar 60% HHKB to cart" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("shows the new arrival badge", async () => {
    await render(<ProductTile item={{ ...item, badge: "new-arrival" }} onAdd={jest.fn()} />);

    expect(screen.getByText("New arrival")).toBeTruthy();
    expect(screen.queryByText("Last units")).toBeNull();
  });
});
