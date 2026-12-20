"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, Stay } from "@/data/stays";

export interface CartItem {
  product: Product;
  quantity: number;
  stayTitle: string;
  hostName: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, stayTitle: string, hostName: string) => void;
  addBundle: (products: Product[], stayTitle: string, hostName: string) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  bundleDiscount: number;
  total: number;
  savedStayIds: string[];
  toggleSavedStay: (stayId: string) => void;
  customStays: Stay[];
  customProducts: Record<string, Product>;
  hasLoadedCustomStays: boolean;
  publishCustomStay: (stay: Stay, products: Product[]) => void;
}

const STAYS_STORAGE_KEY = "stayshop_custom_stays_v1";
const PRODUCTS_STORAGE_KEY = "stayshop_custom_products_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [savedStayIds, setSavedStayIds] = useState<string[]>([]);
  const [customStays, setCustomStays] = useState<Stay[]>([]);
  const [customProducts, setCustomProducts] = useState<Record<string, Product>>(
    {}
  );
  const [hasLoadedCustomStays, setHasLoadedCustomStays] = useState(false);

  useEffect(() => {
    try {
      const savedStays = localStorage.getItem(STAYS_STORAGE_KEY);
      const savedProds = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (savedStays) setCustomStays(JSON.parse(savedStays));
      if (savedProds) setCustomProducts(JSON.parse(savedProds));
    } catch {
      // Ignore malformed localStorage
    } finally {
      setHasLoadedCustomStays(true);
    }
  }, []);

  const publishCustomStay = (stay: Stay, products: Product[]) => {
    setCustomStays((prev) => {
      const next = [stay, ...prev.filter((s) => s.id !== stay.id)];
      try {
        localStorage.setItem(STAYS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors on large base64 images
      }
      return next;
    });
    setCustomProducts((prev) => {
      const next = { ...prev };
      for (const p of products) {
        next[p.id] = p;
      }
      try {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const addItem = (product: Product, stayTitle: string, hostName: string) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1, stayTitle, hostName }];
    });
    setIsOpen(true);
  };

  const addBundle = (
    products: Product[],
    stayTitle: string,
    hostName: string
  ) => {
    setItems((prev) => {
      const next = [...prev];
      for (const product of products) {
        const idx = next.findIndex((i) => i.product.id === product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({ product, quantity: 1, stayTitle, hostName });
        }
      }
      return next;
    });
    setIsOpen(true);
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQty = (productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const toggleSavedStay = (stayId: string) => {
    setSavedStayIds((prev) =>
      prev.includes(stayId)
        ? prev.filter((id) => id !== stayId)
        : [...prev, stayId]
    );
  };

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce(
    (acc, i) => acc + i.product.price * i.quantity,
    0
  );
  // 10% Room Bundle discount when 3+ items are in the cart
  const bundleDiscount = totalCount >= 3 ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - bundleDiscount;

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        addBundle,
        removeItem,
        updateQty,
        clearCart,
        totalCount,
        subtotal,
        bundleDiscount,
        total,
        savedStayIds,
        toggleSavedStay,
        customStays,
        customProducts,
        hasLoadedCustomStays,
        publishCustomStay,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
