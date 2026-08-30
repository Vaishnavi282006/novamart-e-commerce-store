import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem } from '../types';

export interface ShippingOption {
  id: string;
  name: string;
  price: number;
  deliveryDays: string;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'std', name: 'Standard Shipping', price: 0, deliveryDays: '3-5 Business Days' },
  { id: 'exp', name: 'Express Courier', price: 9.99, deliveryDays: '1-2 Business Days' },
  { id: 'ovn', name: 'Overnight Priority', price: 19.99, deliveryDays: 'Next Morning' }
];

interface CartContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  discount: number;
  discountCode: string;
  applyDiscountCode: (code: string) => { success: boolean; message: string };
  removeDiscountCode: () => void;
  selectedShipping: ShippingOption;
  setSelectedShipping: (option: ShippingOption) => void;
  tax: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('novamart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [discountCode, setDiscountCode] = useState<string>('WELCOME10');
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption>(SHIPPING_OPTIONS[0]);

  useEffect(() => {
    try {
      localStorage.setItem('novamart_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to persist cart:', e);
    }
  }, [cart]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingIndex].quantity + quantity;
        // Cap at stock
        updated[existingIndex].quantity = Math.min(product.stock, newQty);
        return updated;
      } else {
        return [...prevCart, { product, quantity: Math.min(product.stock, quantity) }];
      }
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.product.id === productId) {
          const validQty = Math.min(item.product.stock, quantity);
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = Math.round(cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 100) / 100;

  // Calculate discount
  let discount = 0;
  if (discountCode.toUpperCase() === 'SAVE20') {
    discount = Math.round(subtotal * 0.20 * 100) / 100;
  } else if (discountCode.toUpperCase() === 'WELCOME10') {
    discount = Math.round(subtotal * 0.10 * 100) / 100;
  } else if (discountCode.toUpperCase() === 'PRODEV') {
    discount = Math.min(subtotal, 50.00);
  }

  const applyDiscountCode = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed === 'SAVE20') {
      setDiscountCode('SAVE20');
      return { success: true, message: '🎉 Code SAVE20 applied: 20% OFF your entire cart!' };
    } else if (trimmed === 'WELCOME10') {
      setDiscountCode('WELCOME10');
      return { success: true, message: '🎉 Code WELCOME10 applied: 10% OFF welcome bonus!' };
    } else if (trimmed === 'PRODEV') {
      setDiscountCode('PRODEV');
      return { success: true, message: '🎉 Code PRODEV applied: $50.00 instant developer credit!' };
    }
    return { success: false, message: 'Invalid promo code. Try SAVE20, WELCOME10, or PRODEV.' };
  };

  const removeDiscountCode = () => {
    setDiscountCode('');
  };

  const shippingFee = subtotal > 150 && selectedShipping.id === 'std' ? 0 : selectedShipping.price;
  const taxableSubtotal = Math.max(0, subtotal - discount);
  const tax = Math.round(taxableSubtotal * 0.08 * 100) / 100;
  const total = Math.max(0, Math.round((taxableSubtotal + shippingFee + tax) * 100) / 100);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItemsCount,
        subtotal,
        discount,
        discountCode,
        applyDiscountCode,
        removeDiscountCode,
        selectedShipping,
        setSelectedShipping,
        tax,
        total
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
