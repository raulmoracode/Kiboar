// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Price } from "../src/components/Price";

afterEach(cleanup);

describe("the price", () => {
  it("shows one price when there is no discount", () => {
    render(<Price price={{ amount: 189, currency_code: "eur" }} />);

    const price = screen.getByText(/^189/);
    expect(price).toBeTruthy();
    expect(price.className).not.toContain("line-through");
  });

  it("shows the original struck in green beside the sale price", () => {
    render(<Price price={{ amount: 149, original_amount: 189, currency_code: "eur" }} />);

    const original = screen.getByText(/^189/);
    expect(original.className).toContain("line-through");
    expect(original.className).toContain("decoration-lime-300");
    expect(screen.getByText(/^149/)).toBeTruthy();
  });

  it("shows a dash without a price", () => {
    render(<Price price={null} />);

    expect(screen.getByText("—")).toBeTruthy();
  });
});
