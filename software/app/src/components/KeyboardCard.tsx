import type { BoardSummary } from "../lib/bindings/BoardSummary";
import { KeyboardPreview } from "./KeyboardPreview";

interface Props {
  board: BoardSummary;
  selected: boolean;
  connected?: boolean;
  onSelect: () => void;
}

export function KeyboardCard({ board, selected, connected = false, onSelect }: Props) {
  const hasLinks = Boolean(board.files_url || board.shop_url);

  return (
    <article
      className={`group relative flex h-full min-h-[180px] flex-col overflow-hidden kiboar-card transition-colors ${
        selected ? "border-lime-300/30 bg-lime-300/[0.03]" : "hover:border-white/25"
      }`}
    >
      {connected ? (
        <span className="pointer-events-none absolute right-4 top-4 size-1.5 rounded-full bg-lime-300" />
      ) : null}

      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className="flex min-h-0 flex-1 flex-col p-0 text-left"
      >
        <div className="px-5 pt-4">
          <p className="truncate text-[15px] font-medium text-zinc-100">{board.name}</p>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center border-b border-white/[0.06] p-4 text-white transition-colors group-hover:text-lime-300">
          <KeyboardPreview layout={board.layout ?? []} className="h-full w-full" />
        </div>
      </button>

      {hasLinks ? (
        <div className="flex shrink-0 items-baseline justify-end gap-2 px-5 pb-4 pt-4">
          {board.files_url ? (
            <a
              href={board.files_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${board.name} files on GitHub (opens in a new tab)`}
              className="kiboar-link text-[11px] text-zinc-400"
            >
              GitHub
            </a>
          ) : null}
          {board.files_url && board.shop_url ? (
            <span aria-hidden="true" className="text-[11px] text-zinc-700">
              ·
            </span>
          ) : null}
          {board.shop_url ? (
            <a
              href={board.shop_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Shop ${board.name} (opens in a new tab)`}
              className="text-[11px] font-medium text-lime-300 transition-colors hover:text-lime-200"
            >
              Shop
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
