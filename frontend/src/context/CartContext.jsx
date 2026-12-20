import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  subtotal: 0,
  tax_amount: 0,
  shipping_amount: 0,
  total_amount: 0,
  item_count: 0,
};

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/cart');
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const upsertItem = async (productId, quantity) => {
    if (!user) {
      addToast('Please sign in to manage your shopping bag.', 'error');
      return false;
    }
    try {
      const data = await apiRequest('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ product_id: productId, quantity }),
      });
      setCart(data);
      return true;
    } catch (err) {
      addToast(err.message, 'error');
      return false;
    }
  };

  const addToCart = async (product, delta = 1) => {
    const existing = cart.items.find((i) => i.product_id === product.id);
    const nextQty = (existing ? existing.quantity : 0) + delta;
    const ok = await upsertItem(product.id, nextQty);
    if (ok) {
      addToast(`Added "${product.title}" to your bag.`);
    }
    return ok;
  };

  const removeItem = async (productId) => {
    try {
      const data = await apiRequest(`/cart/items/${productId}`, { method: 'DELETE' });
      setCart(data);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const clearCart = async () => {
    try {
      const data = await apiRequest('/cart', { method: 'DELETE' });
      setCart(data);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <CartContext.Provider value={{ cart, loading, fetchCart, upsertItem, addToCart, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
