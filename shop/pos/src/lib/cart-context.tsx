import { createContext, type ReactNode, useContext, useState } from "react";

import type { Buyer } from "../types/buyer";
import type { CartLine } from "../types/cart";
import type { CartContextValue } from "../types/context";
import { EMPTY_BUYER } from "./buyer";
import { addLine, cartCount, cartTotal, setQuantity, stepLine } from "./cart";

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [buyer, setBuyerState] = useState<Buyer>(EMPTY_BUYER);

  return (
    <CartContext.Provider
      value={{
        lines,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        buyer,
        setBuyer: (patch) => setBuyerState((current) => ({ ...current, ...patch })),
        count: cartCount(lines),
        total: cartTotal(lines),
        add: (line) => setLines((current) => addLine(current, line)),
        setQuantity: (id, quantity) => setLines((current) => setQuantity(current, id, quantity)),
        step: (id, delta) => setLines((current) => stepLine(current, id, delta)),
        clear: () => {
          setLines([]);
          setBuyerState(EMPTY_BUYER);
        },
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
