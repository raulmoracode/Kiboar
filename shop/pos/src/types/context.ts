import type { Buyer } from "./buyer";
import type { CartLine } from "./cart";

export interface AuthContextValue {
  token: string | null;
  ready: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export interface CartContextValue {
  lines: CartLine[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  buyer: Buyer;
  setBuyer: (patch: Partial<Buyer>) => void;
  count: number;
  total: number;
  add: (line: Omit<CartLine, "quantity">) => void;
  setQuantity: (id: string, quantity: number) => void;
  step: (id: string, delta: number) => void;
  clear: () => void;
}
