import { describe, expect, it } from "vitest";

import type { Keyboard } from "../src/index";
import { buildRegistry, type Registry } from "../src/registry";

const design = {
  definition: "software/boards/x/rev1.json",
  files: "https://github.com/raulmoracode/Kiboar/tree/main/software/boards/x",
  mcu: "rp2040-zero",
  matrix: { rows: 1, cols: 1 },
  keys: 1,
  split: false,
};

const existing: Registry = {
  schema: "kiboar.registry/1",
  generated: "2026-01-01",
  mcus: [{ id: "rp2040-zero" }],
  boards: [],
  firmware: [{ id: "firmware" }],
};

function board(overrides: Partial<Keyboard> = {}): Keyboard {
  return {
    id: "x",
    name: "X",
    hwRev: 1,
    design,
    shop: null,
    ...overrides,
  };
}

describe("the registry projection", () => {
  it("lists published designs and links them to the site", () => {
    const registry = buildRegistry([board()], existing, {
      generated: "2026-02-01",
      siteUrl: "https://kiboar.example/",
    });

    expect(registry.boards).toEqual([
      {
        board_id: "x",
        hw_rev: 1,
        definition: "boards/x/rev1.json",
        files_url: design.files,
        shop_url: null,
      },
    ]);
    expect(registry.generated).toBe("2026-02-01");
  });

  it("builds the shop URL from the handle when the board is sold", () => {
    const registry = buildRegistry(
      [
        board({
          shop: {
            handle: "x-board",
            title: "X",
            description: "X",
            subtitle: "X",
            type: "Keyboard",
            category: "keyboards-60",
            tags: ["60%"],
            price: 1,
            currency: "eur",
            image: "x.png",
            specs: {},
          },
        }),
      ],
      existing,
      { generated: "2026-02-01", siteUrl: "https://kiboar.example" },
    );

    expect(registry.boards[0]?.shop_url).toBe("https://kiboar.example/shop/?p=x-board");
  });

  it("skips a keyboard that has no published design", () => {
    const registry = buildRegistry([board({ design: null })], existing, {
      generated: "2026-02-01",
      siteUrl: "https://kiboar.example",
    });

    expect(registry.boards).toEqual([]);
  });

  it("keeps the MCUs and firmware it does not own", () => {
    const registry = buildRegistry([], existing, {
      generated: "2026-02-01",
      siteUrl: "https://kiboar.example",
    });

    expect(registry.mcus).toEqual(existing.mcus);
    expect(registry.firmware).toEqual(existing.firmware);
    expect(registry.schema).toBe(existing.schema);
  });

  it("rejects a definition that is not the board revision", () => {
    expect(() =>
      buildRegistry([board({ hwRev: 2 })], existing, {
        generated: "2026-02-01",
        siteUrl: "https://kiboar.example",
      }),
    ).toThrow(/expected "boards\/x\/rev2.json"/);
  });
});
