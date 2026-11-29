import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { repository, site } from "@kiboar/links";
import { describe, expect, it } from "vitest";

import catalogue from "../boards.json";
import {
  keyboards,
  type PublishedKeyboard,
  publishedKeyboards,
  schema,
  soldKeyboards,
} from "../src/index";
import { buildRegistry, type Registry } from "../src/registry";

interface BoardDefinition {
  board_id: string;
  name: string;
  hw_rev: number;
  mcu: string;
  matrix: { rows: number; cols: number };
  keys: unknown[];
  split: boolean;
}

const root = resolve(process.cwd(), "../..");

function read<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(root, path), "utf8")) as T;
}

const registry = read<Registry>("software/registry/index.json");

function definitionOf(board: PublishedKeyboard): BoardDefinition {
  return read<BoardDefinition>(board.design.definition);
}

describe("the board catalogue", () => {
  it("uses the same schema tag in the data and the module", () => {
    expect(catalogue.schema).toBe(schema);
    expect(schema).toBe("kiboar.catalog/1");
  });

  it("lists something that is either published or sold", () => {
    expect(keyboards.length).toBeGreaterThan(0);

    for (const board of keyboards) {
      expect(board.design !== null || board.shop !== null).toBe(true);
    }
  });

  it("has unique ids and unique shop handles", () => {
    const ids = keyboards.map((board) => board.id);
    const handles = soldKeyboards.map((board) => board.shop.handle);

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(handles).size).toBe(handles.length);
  });

  it.each(publishedKeyboards)("matches the $id rev$hwRev definition", (board) => {
    const definition = definitionOf(board);

    expect(definition.board_id).toBe(board.id);
    expect(definition.name).toBe(board.name);
    expect(definition.hw_rev).toBe(board.hwRev);
    expect(definition.mcu).toBe(board.design.mcu);
    expect(definition.matrix.rows).toBe(board.design.matrix.rows);
    expect(definition.matrix.cols).toBe(board.design.matrix.cols);
    expect(definition.keys).toHaveLength(board.design.keys);
    expect(definition.split).toBe(board.design.split);
  });

  it("covers the Studio registry exactly", () => {
    expect(registry.schema).toBe("kiboar.registry/1");
    expect(registry.boards).toHaveLength(publishedKeyboards.length);

    for (const board of publishedKeyboards) {
      const entry = registry.boards.find(
        (candidate) => candidate.board_id === board.id && candidate.hw_rev === board.hwRev,
      );

      expect(entry, `${board.id} rev${board.hwRev} is missing from the registry`).toBeDefined();
      expect(`software/${entry?.definition}`).toBe(board.design.definition);
      expect(entry?.files_url).toBe(board.design.files);
      expect(entry?.shop_url).toBe(board.shop ? `${site}/shop/?p=${board.shop.handle}` : null);
    }
  });

  it("is generated from the catalogue", () => {
    expect(registry).toEqual(
      buildRegistry(keyboards, registry, {
        generated: registry.generated,
        siteUrl: site,
      }),
    );
  });

  it("links every published board to its published files", () => {
    for (const board of publishedKeyboards) {
      const files = new URL(board.design.files);
      const hardware = `keyboards/${board.id}/rev${board.hwRev}`;
      const published = existsSync(resolve(root, hardware))
        ? hardware
        : dirname(board.design.definition);

      expect(files.origin + files.pathname).toBe(`${repository}/tree/main/${published}`);
    }
  });

  it("lists the commerce values the shop seed needs", () => {
    for (const board of soldKeyboards) {
      expect(board.shop.handle).toMatch(/^[a-z0-9-]+$/);
      expect(board.shop.title.trim()).not.toBe("");
      expect(board.shop.price).toBeGreaterThan(0);
      expect(board.shop.currency).toMatch(/^[a-z]{3}$/);
      expect(board.shop.image).toMatch(/\.(png|jpe?g|webp)$/);
      expect(board.shop.tags.length).toBeGreaterThan(0);

      if (board.design && typeof board.shop.specs.keys === "number") {
        expect(board.shop.specs.keys).toBe(board.design.keys);
      }
    }
  });
});
