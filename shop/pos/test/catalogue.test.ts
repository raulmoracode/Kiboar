import {
  imageUrl,
  isVariantSoldOut,
  toCatalogueItem,
  variantPrice,
  variantStock,
} from "../src/lib/catalogue";
import { apiUrl } from "../src/lib/config";

describe("the POS catalogue", () => {
  it("maps the first variant and its EUR price", () => {
    expect(
      toCatalogueItem({
        id: "prod_1",
        title: "Kiboar 60% HHKB",
        thumbnail: "/static/kiboar-60.png",
        variants: [
          {
            id: "var_1",
            title: "Standard",
            prices: [{ amount: 189, currency_code: "eur" }],
          },
        ],
      }),
    ).toEqual({
      variantId: "var_1",
      productId: "prod_1",
      title: "Kiboar 60% HHKB",
      unitAmount: 189,
      currency: "eur",
      thumbnail: "/static/kiboar-60.png",
      soldOut: false,
      stock: null,
      badge: null,
    });
  });

  it("marks a variant with no stock as sold out", () => {
    const item = toCatalogueItem({
      id: "prod_1",
      title: "Kiboar Split",
      variants: [
        {
          id: "var_1",
          title: "Standard",
          prices: [{ amount: 219, currency_code: "eur" }],
          inventory_quantity: 0,
          manage_inventory: true,
          allow_backorder: false,
        },
      ],
    });

    expect(item?.soldOut).toBe(true);
    expect(item?.stock).toBe(0);
    expect(item?.badge).toBe("sold-out");
  });

  it("picks one badge per product, and a stock state wins", () => {
    const soldOutVariant = {
      id: "var_1",
      title: "Standard",
      prices: [{ amount: 219, currency_code: "eur" }],
      inventory_quantity: 0,
      manage_inventory: true,
      allow_backorder: false,
    };
    const inStockVariant = {
      id: "var_1",
      title: "Standard",
      prices: [{ amount: 219, currency_code: "eur" }],
      inventory_quantity: 4,
      manage_inventory: true,
      allow_backorder: false,
    };
    const product = (variant: typeof inStockVariant, metadata: Record<string, unknown>) =>
      toCatalogueItem({ id: "prod_1", title: "Kiboar 65", metadata, variants: [variant] });

    expect(product(soldOutVariant, { restock_status: "soon" })?.badge).toBe("restock");
    expect(
      product(soldOutVariant, { restock_status: "soon", last_units: true, new_arrival: true })
        ?.badge,
    ).toBe("restock");
    expect(product(soldOutVariant, { last_units: true })?.badge).toBe("sold-out");
    expect(product(inStockVariant, { last_units: true, new_arrival: true })?.badge).toBe(
      "last-units",
    );
    expect(product(inStockVariant, { new_arrival: true })?.badge).toBe("new-arrival");
    expect(
      product(inStockVariant, { restock_status: "soon", last_units: false })?.badge,
    ).toBeNull();
    expect(product(inStockVariant, {})?.badge).toBeNull();
  });

  it("caps the sellable units and removes the cap without stock management", () => {
    expect(
      variantStock({
        id: "var_1",
        title: "Standard",
        inventory_quantity: 4,
        manage_inventory: true,
        allow_backorder: false,
      }),
    ).toBe(4);
    expect(
      variantStock({
        id: "var_1",
        title: "Standard",
        inventory_quantity: 0,
        manage_inventory: true,
        allow_backorder: true,
      }),
    ).toBeNull();
    expect(
      variantStock({
        id: "var_1",
        title: "Standard",
        inventory_quantity: 0,
        manage_inventory: false,
        allow_backorder: false,
      }),
    ).toBeNull();
    expect(variantStock({ id: "var_1", title: "Standard", inventory_quantity: null })).toBeNull();
  });

  it("keeps a variant available when it allows backorder or does not manage stock", () => {
    expect(
      isVariantSoldOut({
        id: "var_1",
        title: "Standard",
        inventory_quantity: 0,
        manage_inventory: true,
        allow_backorder: true,
      }),
    ).toBe(false);

    expect(
      isVariantSoldOut({
        id: "var_1",
        title: "Standard",
        inventory_quantity: 0,
        manage_inventory: false,
        allow_backorder: false,
      }),
    ).toBe(false);

    expect(
      isVariantSoldOut({
        id: "var_1",
        title: "Standard",
        inventory_quantity: null,
        manage_inventory: true,
      }),
    ).toBe(false);

    expect(
      isVariantSoldOut({
        id: "var_1",
        title: "Standard",
        inventory_quantity: 3,
        manage_inventory: true,
        allow_backorder: false,
      }),
    ).toBe(false);
  });

  it("prefers EUR and falls back to the first price", () => {
    expect(
      variantPrice({
        id: "var_1",
        title: "Standard",
        prices: [
          { amount: 200, currency_code: "usd" },
          { amount: 189, currency_code: "eur" },
        ],
      }),
    ).toEqual({ amount: 189, currency_code: "eur" });

    expect(
      variantPrice({
        id: "var_1",
        title: "Standard",
        prices: [{ amount: 200, currency_code: "usd" }],
      }),
    ).toEqual({ amount: 200, currency_code: "usd" });
  });

  it("skips products without a variant or a price", () => {
    expect(toCatalogueItem({ id: "prod_1", title: "Draft" })).toBeNull();
    expect(
      toCatalogueItem({
        id: "prod_1",
        title: "No price",
        variants: [{ id: "var_1", title: "Standard" }],
      }),
    ).toBeNull();
  });

  it("resolves photos against the Medusa URL", () => {
    expect(imageUrl("/static/kiboar-60.png")).toBe(`${apiUrl}/static/kiboar-60.png`);
    expect(imageUrl("https://cdn.example.com/kiboar-60.png")).toBe(
      "https://cdn.example.com/kiboar-60.png",
    );
    expect(imageUrl(null)).toBeNull();
  });
});
