/** The product metadata fields the admin specifications widget edits. */
export type SpecField = "mcu" | "case" | "keys" | "layout";

export type SpecValues = Record<SpecField, string>;

export type SpecErrors = Partial<Record<SpecField, string>>;

export interface ProductWithMetadata {
  metadata?: Record<string, unknown> | null;
}
