import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  item_product_id: number;
  item_name: string;
  item_code?: string;
  image?: string;
  quantity: number;
  unit_price: number;
  pack_type_name?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  updateQty: (id: number, qty: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.item_product_id === item.item_product_id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.item_product_id === item.item_product_id
                  ? { ...i, quantity: i.quantity + (item.quantity || 1) }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: item.quantity || 1 }] };
        }),

      updateQty: (id, qty) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.item_product_id === id ? { ...i, quantity: Math.max(1, qty) } : i
            )
            .filter((i) => i.quantity > 0),
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.item_product_id !== id),
        })),

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0),
    }),
    { name: "customer-cart" }
  )
);
