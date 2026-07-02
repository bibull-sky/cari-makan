import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth, API_BASE_URL } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load cart from backend when token changes, or fall back to localStorage
  useEffect(() => {
    const fetchCart = async () => {
      if (token) {
        try {
          const response = await fetch(`${API_BASE_URL}/cart`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (response.ok) {
            const data = await response.json();
            setCart(data.cart || []);
          }
        } catch (error) {
          console.error('Error fetching cart:', error);
        }
      } else {
        const localCart = localStorage.getItem('cart');
        if (localCart) {
          setCart(JSON.parse(localCart));
        } else {
          setCart([]);
        }
      }
      setLoading(false);
    };

    fetchCart();
  }, [token]);

  // Sync cart to backend/localStorage whenever state changes
  const syncCart = async (newCart) => {
    setCart(newCart);
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ cart: newCart }),
        });
      } catch (error) {
        console.error('Error syncing cart with server:', error);
      }
    } else {
      localStorage.setItem('cart', JSON.stringify(newCart));
    }
  };

  const addToCart = (meal) => {
    const existingItemIdx = cart.findIndex(item => item.idMeal === meal.idMeal);
    let newCart = [];
    if (existingItemIdx >= 0) {
      newCart = [...cart];
      newCart[existingItemIdx].quantity += 1;
    } else {
      newCart = [...cart, { ...meal, quantity: 1 }];
    }
    syncCart(newCart);
  };

  const removeFromCart = (idMeal) => {
    const newCart = cart.filter(item => item.idMeal !== idMeal);
    syncCart(newCart);
  };

  const updateQuantity = (idMeal, quantity) => {
    if (quantity <= 0) {
      removeFromCart(idMeal);
      return;
    }
    const newCart = cart.map(item => 
      item.idMeal === idMeal ? { ...item, quantity } : item
    );
    syncCart(newCart);
  };

  const clearCart = () => {
    syncCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
