import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  veg: boolean;
  emoji: string;
  source: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  add: (item: Omit<CartItem, "quantity">) => void;
  decrement: (id: string) => void;
  clear: () => void;
  setOpen: (isOpen: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (item) =>
        set(({ items }) => {
          const existing = items.find((cartItem) => cartItem.id === item.id);
          if (!existing) return { items: [...items, { ...item, quantity: 1 }] };
          return {
            items: items.map((cartItem) =>
              cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
            ),
          };
        }),
      decrement: (id) =>
        set(({ items }) => ({
          items: items
            .map((cartItem) =>
              cartItem.id === id ? { ...cartItem, quantity: cartItem.quantity - 1 } : cartItem,
            )
            .filter((cartItem) => cartItem.quantity > 0),
        })),
      clear: () => set({ items: [] }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    {
      name: "swiggy-campus-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ items }) => ({ items }),
      skipHydration: true,
    },
  ),
);

export const selectItemCount = (state: CartState) =>
  state.items.reduce((count, item) => count + item.quantity, 0);

export const selectSubtotal = (state: CartState) =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0);

export const selectQuantity = (id: string) => (state: CartState) =>
  state.items.find((item) => item.id === id)?.quantity ?? 0;
