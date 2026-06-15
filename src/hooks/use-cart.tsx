import { useState, useEffect, useCallback } from 'react';
import { getCart, getCartCount, getCartTotal, type CartItem } from '@/lib/cart-store';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(getCart());
  const [count, setCount] = useState(getCartCount());
  const [total, setTotal] = useState(getCartTotal());

  const refresh = useCallback(() => {
    setItems(getCart());
    setCount(getCartCount());
    setTotal(getCartTotal());
  }, []);

  useEffect(() => {
    window.addEventListener('cart-updated', refresh);
    return () => window.removeEventListener('cart-updated', refresh);
  }, [refresh]);

  return { items, count, total, refresh };
}
