"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
  };
  quantity: number;
  price: number;
}

interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
  updatedAt: string;
}

interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
}

type CartAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_CART"; payload: Cart }
  | { type: "SET_ERROR"; payload: string }
  | { type: "CLEAR_CART" };

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_CART":
      return { ...state, cart: action.payload, error: null };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "CLEAR_CART":
      return { ...state, cart: null };
    default:
      return state;
  }
};

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartItem: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  getCart: () => Promise<void>;
  clearCart: () => void;
  getCartItemCount: () => number;
  getCartTotal: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(cartReducer, {
    cart: null,
    loading: false,
    error: null,
  });
  const { toast } = useToast();

  const getCart = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await fetch("/api/cart", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          // User not authenticated, clear cart
          dispatch({ type: "CLEAR_CART" });
          return;
        }
        throw new Error("Failed to fetch cart");
      }

      const data = await response.json();
      if (data.success) {
        dispatch({ type: "SET_CART", payload: data.cart });
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      dispatch({ type: "SET_ERROR", payload: "Failed to load cart" });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const addToCart = async (productId: string, quantity: number) => {
    if (
      !productId ||
      typeof productId !== "string" ||
      !quantity ||
      quantity < 1
    ) {
      toast({
        title: "Invalid input",
        description: "Could not add item to cart. Please try again.",
        variant: "destructive",
      });
      return;
    }
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId, quantity }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          toast({
            title: "Authentication required",
            description: "Please log in to add items to cart",
            variant: "destructive",
          });
          return;
        }
        throw new Error("Failed to add item to cart");
      }

      const data = await response.json();
      if (data.success) {
        dispatch({ type: "SET_CART", payload: data.cart });
        toast({
          title: "Added to cart",
          description: "Item has been added to your cart",
        });
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const updateCartItem = async (productId: string, quantity: number) => {
    if (
      !productId ||
      typeof productId !== "string" ||
      !quantity ||
      quantity < 1
    ) {
      toast({
        title: "Invalid input",
        description: "Could not update cart item. Please try again.",
        variant: "destructive",
      });
      return;
    }
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await fetch("/api/cart", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId, quantity }),
      });

      if (!response.ok) {
        throw new Error("Failed to update cart item");
      }

      const data = await response.json();
      if (data.success) {
        dispatch({ type: "SET_CART", payload: data.cart });
      }
    } catch (error) {
      console.error("Error updating cart item:", error);
      toast({
        title: "Error",
        description: "Failed to update cart item",
        variant: "destructive",
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!productId || typeof productId !== "string") {
      toast({
        title: "Invalid input",
        description: "Could not remove item from cart. Please try again.",
        variant: "destructive",
      });
      return;
    }
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove item from cart");
      }

      const data = await response.json();
      if (data.success) {
        dispatch({ type: "SET_CART", payload: data.cart });
        toast({
          title: "Removed from cart",
          description: "Item has been removed from your cart",
        });
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const clearCart = async () => {
    console.log("Starting cart clear process...");

    try {
      // Clear cart from server
      const response = await fetch("/api/cart", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({}), // Empty body to clear entire cart
      });

      if (response.ok) {
        console.log("Cart cleared from server successfully");
      } else {
        const errorData = await response.json();
        console.error("Failed to clear cart from server:", errorData);
      }
    } catch (error) {
      console.error("Error clearing cart from server:", error);
    }

    // Clear local state
    dispatch({ type: "CLEAR_CART" });
    console.log("Cart cleared from local state");

    // Clear localStorage
    localStorage.removeItem("cart");
    localStorage.removeItem("checkout_cart_backup");
    localStorage.removeItem("checkout_shipping_address");
    localStorage.removeItem("checkout_notes");
    console.log("Cart cleared from localStorage");

    console.log("Cart clear process completed");
  };

  const getCartItemCount = (): number => {
    if (!state.cart) return 0;
    return state.cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  const getCartTotal = (): number => {
    if (!state.cart) return 0;
    return state.cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  useEffect(() => {
    getCart();
  }, []);

  const value: CartContextType = {
    cart: state.cart,
    loading: state.loading,
    error: state.error,
    addToCart,
    updateCartItem,
    removeFromCart,
    getCart,
    clearCart,
    getCartItemCount,
    getCartTotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
