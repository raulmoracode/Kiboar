import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  availableQuantity,
  firmwareUrl,
  formatPrice,
  isLastUnits,
  isNewArrival,
  isRestockSoon,
  keyboardFilesUrl,
  variantPrice,
} from "../src/lib/api";
import type { Product, Variant } from "../src/types/store";

beforeEach(() => {
  vi.stubGlobal("navigator", { language: "en-US" });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const productWithFiles = (value: unknown): Product => ({
  id: "prod_1",
  title: "Kiboar 60% HHKB",
  handle: "kb60-hhkb",
  description: null,
  thumbnail: null,
  metadata: value === undefined ? null : { keyboard_files_url: value },
});

const productWithFirmware = (value: unknown): Product => ({
  id: "prod_1",
  title: "Kiboar 60% HHKB",
  handle: "kb60-hhkb",
  description: null,
  thumbnail: null,
  metadata: value === undefined ? null : { firmware_url: value },
});

describe("storefront prices", () => {
  it("formats Medusa amounts as major units with the currency after the amount", () => {
    const whole = formatPrice({ amount: 189, currency_code: "eur" });
    expect(whole).toContain("189");
    expect(whole).not.toContain(",00");
    expect(whole.trim().endsWith("€")).toBe(true);

    const cents = formatPrice({ amount: 149.9, currency_code: "eur" });
    expect(cents).toContain("149,90");
    expect(cents.trim().endsWith("€")).toBe(true);

    expect(formatPrice({ amount: 59, currency_code: "eur" })).toContain("59");
    expect(formatPrice(null)).toBe("—");
  });

  it("prefers the region calculated price", () => {
    expect(
      variantPrice(
        {
          id: "var_1",
          title: "Standard",
          prices: [{ amount: 200, currency_code: "eur" }],
          calculated_price: { calculated_amount: 149, currency_code: "eur" },
        },
        "eur",
      ),
    ).toEqual({ amount: 149, currency_code: "eur", original_amount: null });
  });

  it("keeps the original amount from a price list", () => {
    expect(
      variantPrice(
        {
          id: "var_1",
          title: "Standard",
          prices: [{ amount: 200, currency_code: "eur" }],
          calculated_price: {
            calculated_amount: 149,
            original_amount: 200,
            currency_code: "eur",
          },
        },
        "eur",
      ),
    ).toEqual({ amount: 149, currency_code: "eur", original_amount: 200 });
  });

  it("falls back to the variant prices", () => {
    expect(
      variantPrice(
        {
          id: "var_1",
          title: "Standard",
          prices: [{ amount: 189, currency_code: "eur" }],
        },
        "eur",
      ),
    ).toEqual({ amount: 189, currency_code: "eur" });
  });
});

const productWithRestock = (value: unknown): Product => ({
  id: "prod_1",
  title: "Kiboar 60% HHKB",
  handle: "kb60-hhkb",
  description: null,
  thumbnail: null,
  metadata: value === undefined ? null : { restock_status: value },
});

const productWithArrival = (value: unknown): Product => ({
  id: "prod_1",
  title: "Kiboar 60% HHKB",
  handle: "kb60-hhkb",
  description: null,
  thumbnail: null,
  metadata: value === undefined ? null : { new_arrival: value },
});

const productWithLastUnits = (value: unknown): Product => ({
  id: "prod_1",
  title: "Kiboar 60% HHKB",
  handle: "kb60-hhkb",
  description: null,
  thumbnail: null,
  metadata: value === undefined ? null : { last_units: value },
});

describe("the restock state", () => {
  it("reads the soon flag", () => {
    expect(isRestockSoon(productWithRestock("soon"))).toBe(true);
    expect(isRestockSoon(productWithRestock("Soon"))).toBe(true);
  });

  it("ignores other values and a missing flag", () => {
    expect(isRestockSoon(productWithRestock("later"))).toBe(false);
    expect(isRestockSoon(productWithRestock(undefined))).toBe(false);
    expect(isRestockSoon(productWithRestock(42))).toBe(false);
  });
});

describe("the new arrival state", () => {
  it("reads the boolean flag", () => {
    expect(isNewArrival(productWithArrival(true))).toBe(true);
    expect(isNewArrival(productWithArrival(false))).toBe(false);
    expect(isNewArrival(productWithArrival("true"))).toBe(false);
    expect(isNewArrival(productWithArrival(undefined))).toBe(false);
  });
});

describe("the last units state", () => {
  it("reads the boolean flag", () => {
    expect(isLastUnits(productWithLastUnits(true))).toBe(true);
    expect(isLastUnits(productWithLastUnits(false))).toBe(false);
    expect(isLastUnits(productWithLastUnits("true"))).toBe(false);
    expect(isLastUnits(productWithLastUnits(undefined))).toBe(false);
  });
});

describe("the sellable units", () => {
  const variant = (patch: Partial<Variant>): Variant => ({
    id: "var_1",
    title: "Default",
    ...patch,
  });

  it("caps at the units on hand", () => {
    expect(availableQuantity(variant({ inventory_quantity: 4, manage_inventory: true }))).toBe(4);
    expect(availableQuantity(variant({ inventory_quantity: 0, manage_inventory: true }))).toBe(0);
  });

  it("has no cap without stock management or with backorder", () => {
    expect(
      availableQuantity(
        variant({ inventory_quantity: 0, manage_inventory: false, allow_backorder: false }),
      ),
    ).toBeNull();
    expect(
      availableQuantity(
        variant({ inventory_quantity: 0, manage_inventory: true, allow_backorder: true }),
      ),
    ).toBeNull();
    expect(availableQuantity(variant({ inventory_quantity: null }))).toBeNull();
    expect(availableQuantity(undefined)).toBeNull();
  });
});

describe("the keyboard files link", () => {
  const url = "https://github.com/raulmoracode/Kiboar/tree/main/software/boards/kb60-hhkb";

  it("accepts an https GitHub URL", () => {
    expect(keyboardFilesUrl(productWithFiles(url))).toBe(url);
  });

  it("accepts the www host", () => {
    expect(keyboardFilesUrl(productWithFiles("https://www.github.com/raulmoracode/Kiboar"))).toBe(
      "https://www.github.com/raulmoracode/Kiboar",
    );
  });

  it("ignores a missing or empty link", () => {
    expect(keyboardFilesUrl(productWithFiles(undefined))).toBeNull();
    expect(keyboardFilesUrl(productWithFiles(""))).toBeNull();
    expect(keyboardFilesUrl(productWithFiles("   "))).toBeNull();
  });

  it("ignores a value that is not a string", () => {
    expect(keyboardFilesUrl(productWithFiles(42))).toBeNull();
  });

  it("rejects a non-GitHub host and a non-https protocol", () => {
    expect(keyboardFilesUrl(productWithFiles("https://example.com/files"))).toBeNull();
    expect(keyboardFilesUrl(productWithFiles("http://github.com/raulmoracode/Kiboar"))).toBeNull();
    expect(keyboardFilesUrl(productWithFiles("javascript:alert(1)"))).toBeNull();
  });

  it("rejects a malformed URL", () => {
    expect(keyboardFilesUrl(productWithFiles("not a url"))).toBeNull();
  });
});

describe("the official firmware link", () => {
  it("resolves a stored relative file path against the API", () => {
    expect(firmwareUrl(productWithFirmware("/static/1234-firmware.bin"))).toMatch(
      /\/static\/1234-firmware\.bin$/,
    );
  });

  it("accepts an absolute http or https file URL", () => {
    expect(firmwareUrl(productWithFirmware("https://cdn.example.com/fw.bin"))).toBe(
      "https://cdn.example.com/fw.bin",
    );
    expect(firmwareUrl(productWithFirmware("http://localhost:9000/static/fw.bin"))).toBe(
      "http://localhost:9000/static/fw.bin",
    );
  });

  it("ignores a missing or empty file", () => {
    expect(firmwareUrl(productWithFirmware(undefined))).toBeNull();
    expect(firmwareUrl(productWithFirmware(""))).toBeNull();
    expect(firmwareUrl(productWithFirmware("   "))).toBeNull();
  });

  it("ignores a value that is not a string", () => {
    expect(firmwareUrl(productWithFirmware(42))).toBeNull();
  });

  it("rejects an unsafe or malformed URL", () => {
    expect(firmwareUrl(productWithFirmware("javascript:alert(1)"))).toBeNull();
    expect(firmwareUrl(productWithFirmware("ftp://example.com/fw.bin"))).toBeNull();
    expect(firmwareUrl(productWithFirmware("/static/../secret"))).toBeNull();
    expect(firmwareUrl(productWithFirmware("not a url"))).toBeNull();
  });
});
