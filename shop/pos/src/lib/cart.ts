export interface CartLine {
  id: string;
  title: string;
  unitAmount: number;
  currency: string;
  quantity: number;
  thumbnail?: string | null;
  /** Units on hand; `null` when the product has no stock cap. */
  limit: number | null;
}

function capped(quantity: number, limit: number | null): number {
  return limit === null ? quantity : Math.min(quantity, limit);
}

export function addLine(lines: readonly CartLine[], line: Omit<CartLine, "quantity">): CartLine[] {
  const existing = lines.find((candidate) => candidate.id === line.id);
  const limit = existing?.limit ?? line.limit;

  if (limit !== null && limit <= 0) {
    return [...lines];
  }

  if (existing) {
    return lines.map((candidate) =>
      candidate.id === line.id
        ? { ...candidate, quantity: capped(candidate.quantity + 1, limit), limit }
        : candidate,
    );
  }

  return [...lines, { ...line, limit, quantity: 1 }];
}

export function setQuantity(lines: readonly CartLine[], id: string, quantity: number): CartLine[] {
  const line = lines.find((candidate) => candidate.id === id);
  const next = line ? capped(quantity, line.limit) : quantity;

  if (next <= 0) {
    return lines.filter((candidate) => candidate.id !== id);
  }

  return lines.map((candidate) =>
    candidate.id === id ? { ...candidate, quantity: next } : candidate,
  );
}

/** Moves one line by `delta`, respecting its stock cap. */
export function stepLine(lines: readonly CartLine[], id: string, delta: number): CartLine[] {
  const line = lines.find((candidate) => candidate.id === id);

  return line ? setQuantity(lines, id, line.quantity + delta) : [...lines];
}

export function cartTotal(lines: readonly CartLine[]): number {
  return lines.reduce((total, line) => total + line.unitAmount * line.quantity, 0);
}

export function cartCount(lines: readonly CartLine[]): number {
  return lines.reduce((count, line) => count + line.quantity, 0);
}
