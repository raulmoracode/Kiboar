/**
 * Medusa v2 stores and returns prices in major units: 149 is €149.00, not
 * €1.49. Do not divide by 100 here.
 *
 * The shop sells from Spain, so the till prints prices the way the storefront
 * does: the symbol after the amount and no decimals for whole amounts, which
 * keeps a ticket readable (`149 €`, `149,90 €`).
 */
export function formatMoney(amount: number, currency: string): string {
  const cents = Math.round(amount * 100) % 100;

  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
