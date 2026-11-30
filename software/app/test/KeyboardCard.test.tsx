// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KeyboardCard } from "../src/components/KeyboardCard";
import type { BoardSummary } from "../src/lib/bindings/BoardSummary";

const board: BoardSummary = {
  board_id: "kiboar-60",
  name: "Kiboar 60",
  hw_rev: 1,
  mcu: "RP2040",
  rows: 5,
  cols: 12,
  keys: 60,
  layers: 4,
  split: false,
  layout: [{ x: 0, y: 0, w: 1, h: 1 }],
  files_url: null,
  shop_url: null,
};

const linkedBoard: BoardSummary = {
  ...board,
  files_url: "https://github.com/raulmoracode/Kiboar/tree/main/software/boards/kiboar-60",
  shop_url: "https://kiboar.raulmoracode.com/shop/?p=kiboar-60",
};

afterEach(cleanup);

describe("the keyboard card", () => {
  it("reports the selection to the caller", () => {
    const onSelect = vi.fn();
    render(<KeyboardCard board={board} selected={false} onSelect={onSelect} />);

    const card = screen.getByRole("button", { name: /Kiboar 60/ });
    expect(card.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(card);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("marks the selected and connected board", () => {
    render(<KeyboardCard board={board} selected connected onSelect={() => {}} />);

    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("true");
  });

  it("links the board to its files and to the shop", () => {
    render(<KeyboardCard board={linkedBoard} selected={false} onSelect={() => {}} />);

    const files = screen.getByRole("link", { name: /files on GitHub/ });
    expect(files.getAttribute("href")).toBe(linkedBoard.files_url);
    expect(files.getAttribute("target")).toBe("_blank");
    expect(files.getAttribute("rel")).toBe("noreferrer");

    const shop = screen.getByRole("link", { name: /^Shop Kiboar 60/ });
    expect(shop.getAttribute("href")).toBe(linkedBoard.shop_url);
    expect(shop.getAttribute("target")).toBe("_blank");
    expect(shop.getAttribute("rel")).toBe("noreferrer");
  });

  it("hides the links when the board has none", () => {
    render(<KeyboardCard board={board} selected={false} onSelect={() => {}} />);

    expect(screen.queryByRole("link")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <KeyboardCard board={linkedBoard} selected={false} onSelect={() => {}} />,
    );

    const results = await axe.run(container, {
      // jsdom has no layout engine, so axe cannot compute contrast.
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
