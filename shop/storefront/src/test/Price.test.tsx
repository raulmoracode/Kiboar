// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Price } from "../components/Price";
import { formatPrice } from "../lib/api";

afterEach(cleanup);

describe("the price", () => {
  it("shows one price when there is no discount", () => {
    render(<Price price={{ amount: 189, currency_code: "eur" }} />);

    expect(screen.getByText(formatPrice({ amount: 189, currency_code: "eur" }))).toBeTruthy();
    const price = screen.getByText(formatPrice({ amount: 189, currency_code: "eur" }));
    expect(price.className).not.toContain("line-through");
  });

  it("shows the original struck in green beside the sale price", () => {
    render(<Price price={{ amount: 149, original_amount: 189, currency_code: "eur" }} />);

    const original = screen.getByText(formatPrice({ amount: 189, currency_code: "eur" }));
    expect(original.className).toContain("line-through");
    expect(original.className).toContain("decoration-lime-300");
    expect(screen.getByText(formatPrice({ amount: 149, currency_code: "eur" }))).toBeTruthy();
  });

  it("shows a dash without a price", () => {
    render(<Price price={null} />);

    expect(screen.getByText("—")).toBeTruthy();
  });
});
