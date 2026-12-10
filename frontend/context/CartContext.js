'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'tfs_cart_v1';
const MAX_QTY = 20;

// The cart lives in the visitor's browser (localStorage). Checkout happens by sending the order to WhatsApp.
export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setItems(saved.filter((i) => i && i.id && i.qty > 0));
    } catch (_) {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {
      /* storage may be unavailable (private mode) – cart still works for this visit */
    }
  }, [items, ready]);

  const addItem = useCallback((product, qty = 1, { openDrawer = true } = {}) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product._id);
      if (existing) {
        return prev.map((i) => (i.id === product._id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
      }
      return [
        ...prev,
        {
          id: product._id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || '',
          qty: Math.min(MAX_QTY, qty),
        },
      ];
    });
    if (openDrawer) setOpen(true);
  }, []);

  const setQty = useCallback((id, qty) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i))
    );
  }, []);

  const removeItem = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      addItem,
      setQty,
      removeItem,
      clear,
      open,
      openCart: () => setOpen(true),
      closeCart: () => setOpen(false),
    }),
    [items, ready, open, addItem, setQty, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
};
