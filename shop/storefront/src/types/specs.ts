export type SpecKey = "mcu" | "case" | "keys" | "layout";

export interface SpecField {
  key: SpecKey;
  label: string;
}

export interface SpecEntry {
  key: SpecKey;
  label: string;
  value: string;
}
