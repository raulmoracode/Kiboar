import { formatMoney } from "../src/lib/format";

/** Intl separates the amount and the symbol with a non-breaking space. */
const plain = (value: string) => value.replace(/\u00a0/g, " ");

describe("formatMoney", () => {
  it("treats the amount as the currency major unit", () => {
    expect(plain(formatMoney(189, "EUR"))).toBe("189 €");
  });

  it("keeps whole amounts whole and shows real cents", () => {
    expect(plain(formatMoney(149, "eur"))).toBe("149 €");
    expect(plain(formatMoney(149.9, "EUR"))).toBe("149,90 €");
  });

  it("groups thousands the way Spanish does", () => {
    expect(plain(formatMoney(12490, "EUR"))).toBe("12.490 €");
  });
});
