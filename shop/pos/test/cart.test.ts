import { addLine, cartCount, cartTotal, setQuantity } from "../src/lib/cart";
import type { CartLine } from "../src/types/cart";

const coffee: Omit<CartLine, "quantity"> = {
  id: "kb60",
  title: "Kiboar 60",
  unitAmount: 18900,
  currency: "EUR",
  limit: null,
};

describe("the cart", () => {
  it("adds a line and increments an existing one", () => {
    const once = addLine([], coffee);
    expect(once).toHaveLength(1);
    expect(once[0]?.quantity).toBe(1);

    const twice = addLine(once, coffee);
    expect(twice).toHaveLength(1);
    expect(twice[0]?.quantity).toBe(2);
  });

  it("removes a line when the quantity drops to zero", () => {
    const lines = addLine([], coffee);
    expect(setQuantity(lines, coffee.id, 0)).toEqual([]);
  });

  it("totals and counts every unit", () => {
    const lines = addLine(addLine([], coffee), coffee);
    expect(cartTotal(lines)).toBe(37800);
    expect(cartCount(lines)).toBe(2);
  });

  it("never adds past the units on hand", () => {
    const limited = { ...coffee, limit: 2 };
    const one = addLine([], limited);
    const two = addLine(one, limited);
    const three = addLine(two, limited);

    expect(one[0]?.quantity).toBe(1);
    expect(two[0]?.quantity).toBe(2);
    expect(three[0]?.quantity).toBe(2);
  });

  it("never steps past the units on hand", () => {
    const lines = addLine([], { ...coffee, limit: 2 });

    expect(setQuantity(lines, coffee.id, 5)[0]?.quantity).toBe(2);
    expect(setQuantity(lines, coffee.id, 1)[0]?.quantity).toBe(1);
  });

  it("refuses a line the shop cannot sell", () => {
    expect(addLine([], { ...coffee, limit: 0 })).toEqual([]);
  });

  it("keeps incrementing when the product has no cap", () => {
    const lines = addLine(addLine(addLine([], coffee), coffee), coffee);

    expect(lines[0]?.quantity).toBe(3);
    expect(lines[0]?.limit).toBeNull();
  });
});
