import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
  item_product_id: number;
  item_name: string;
  image?: string;
  unit_price: number;
}

interface WishlistState {
  items: WishlistItem[];
  toggleItem: (item: WishlistItem) => void;
  removeItem: (id: number) => void;
  isInWishlist: (id: number) => boolean;
  clearAll: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (item) =>
        set((state) => {
          const exists = state.items.some((i) => i.item_product_id === item.item_product_id);
          return {
            items: exists
              ? state.items.filter((i) => i.item_product_id !== item.item_product_id)
              : [...state.items, item],
          };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.item_product_id !== id),
        })),
      isInWishlist: (id) => get().items.some((i) => i.item_product_id === id),
      clearAll: () => set({ items: [] }),
    }),
    { name: "customer-wishlist" }
  )
);
