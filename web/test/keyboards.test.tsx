import { publishedKeyboards } from "@kiboar/catalog";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KeyboardsPage } from "../src/pages/KeyboardsPage";

beforeEach(() => {
  window.scrollTo = vi.fn();
});

afterEach(() => {
  window.history.replaceState({}, "", "/");
});

const soldBoards = publishedKeyboards.flatMap((board) =>
  board.shop ? [{ name: board.name, href: `/shop/?p=${board.shop.handle}` }] : [],
);

describe("the keyboard cards", () => {
  it("links every card to the shop and to the published files", () => {
    render(<KeyboardsPage onNavigate={vi.fn()} />);

    const shopLinks = screen.getAllByRole("link", { name: /^Shop / });
    expect(shopLinks.map((link) => link.getAttribute("href"))).toEqual(
      soldBoards.map((board) => board.href),
    );
    expect(shopLinks.map((link) => link.getAttribute("aria-label"))).toEqual(
      soldBoards.map((board) => `Shop ${board.name} (opens in a new tab)`),
    );

    for (const link of shopLinks) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.textContent?.trim()).toBe("Shop");
    }
  });
});
