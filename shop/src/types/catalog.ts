/** The product types the Medusa catalogue supports. */
export type ProductType = "Keyboard" | "Macropad" | "Numpad" | "Encoder";

/** The tags the Medusa catalogue supports. */
export type ProductTag =
  | "60%"
  | "65%"
  | "HHKB"
  | "Split"
  | "Macropad"
  | "Numpad"
  | "Encoder"
  | "Hotswap"
  | "Aluminium"
  | "USB-C"
  | "Arrows"
  | "Function row"
  | "Media";

export interface CategorySeed {
  name: string;
  handle: string;
  rank: number;
  children?: CategorySeed[];
}

/** A catalogue entry flattened into the values `createProductsWorkflow` needs. */
export interface SeedProduct {
  handle: string;
  title: string;
  description: string;
  subtitle: string;
  type: ProductType;
  category: string;
  tags: ProductTag[];
  metadata: Record<string, unknown>;
  price: number;
  currency: string;
  image: string;
}

export interface CatalogueDesign {
  definition: string;
  files: string;
  mcu: string;
  matrix: {
    rows: number;
    cols: number;
  };
  keys: number;
  split: boolean;
}

export interface CatalogueShop {
  handle: string;
  title: string;
  description: string;
  subtitle: string;
  type: ProductType;
  category: string;
  tags: ProductTag[];
  price: number;
  currency: string;
  image: string;
  specs: Record<string, string | number | boolean | string[]>;
}

export interface CatalogueKeyboard {
  id: string;
  name: string;
  hwRev: number;
  design: CatalogueDesign | null;
  shop: CatalogueShop | null;
}

export interface Catalogue {
  schema: "kiboar.catalog/1";
  keyboards: CatalogueKeyboard[];
}
