/** A single cap in the decorative keyboard layout. */
export interface KeyDef {
  w: number;
  label?: string;
}

/** A key placed on the keyboard grid. */
export interface Key {
  x: number;
  y: number;
  w: number;
  label?: string;
}
