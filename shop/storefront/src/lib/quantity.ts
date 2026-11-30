/** Clamps a typed quantity to what the shop can sell: at least one unit, at most the stock. */
export function clampQuantity(draft: string, current: number, max: number | null): number {
  const parsed = Number.parseInt(draft, 10);
  const wanted = Number.isFinite(parsed) ? parsed : current;

  return Math.min(Math.max(wanted, 1), max ?? Number.MAX_SAFE_INTEGER);
}
