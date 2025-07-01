"use client";

import React, { createContext, useContext, useReducer, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "./auth-provider";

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
  _id?: string;
  user?: string;
  items: CartItem[];
  updatedAt?: string;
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
  addToCart: (
    productId: string,
    quantity: number,
    product?: any
  ) => Promise<void>;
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

// Local storage helpers
const getLocalCart = (): Cart => {
  if (typeof window === "undefined") return { items: [] };
  const cartJson = localStorage.getItem("localCart");
  return cartJson ? JSON.parse(cartJson) : { items: [] };
};

const setLocalCart = (cart: Cart) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("localCart", JSON.stringify(cart));
};

const clearLocalCart = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("localCart");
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
  const { user } = useAuth();

  // Load cart on mount and when user changes
  useEffect(() => {
    getCart();
  }, [user]);

  const getCart = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });

      if (user) {
        // User is authenticated, fetch from server
        const response = await fetch("/api/cart", {
          method: "GET",
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          if (
            data.success &&
            data.cart &&
            data.cart.items &&
            data.cart.items.length > 0
          ) {
            // Server has cart data, use it and clear local cart
            dispatch({ type: "SET_CART", payload: data.cart });
            clearLocalCart();
          } else {
            // Server has no cart data, check if we have local cart data
            const localCart = getLocalCart();
            if (localCart.items && localCart.items.length > 0) {
              // Use local cart data
              dispatch({ type: "SET_CART", payload: localCart });
            } else {
              // No cart data anywhere
              dispatch({ type: "SET_CART", payload: { items: [] } });
            }
          }
        } else {
          // Server error, fall back to local cart
          const localCart = getLocalCart();
          dispatch({ type: "SET_CART", payload: localCart });
        }
      } else {
        // User not authenticated, use local cart
        const localCart = getLocalCart();
        dispatch({ type: "SET_CART", payload: localCart });
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      // Fall back to local cart on error
      const localCart = getLocalCart();
      dispatch({ type: "SET_CART", payload: localCart });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const addToCart = async (
    productId: string,
    quantity: number,
    product?: any
  ) => {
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

      if (user) {
        // User is authenticated, add to server
        const response = await fetch("/api/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ productId, quantity }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            dispatch({ type: "SET_CART", payload: data.cart });
            toast({
              title: "Added to cart",
              description: "Item has been added to your cart",
            });
          }
        } else {
          throw new Error("Failed to add item to server cart");
        }
      } else {
        // User not authenticated, add to local cart
        const currentCart = state.cart || { items: [] };
        const existingItemIndex = currentCart.items.findIndex(
          (item) => item.product._id === productId
        );

        if (existingItemIndex >= 0) {
          // Update existing item
          currentCart.items[existingItemIndex].quantity += quantity;
        } else {
          // Add new item
          if (!product) {
            throw new Error("Product data required for local cart");
          }
          currentCart.items.push({
            product: {
              _id: product._id,
              name: product.name,
              price: product.price,
              image: product.image,
            },
            quantity,
            price: product.price,
          });
        }

        const updatedCart = {
          ...currentCart,
          updatedAt: new Date().toISOString(),
        };
        dispatch({ type: "SET_CART", payload: updatedCart });
        setLocalCart(updatedCart);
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
    if (!productId || typeof productId !== "string" || quantity < 0) {
      toast({
        title: "Invalid input",
        description: "Could not update cart item. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      dispatch({ type: "SET_LOADING", payload: true });

      if (user) {
        // User is authenticated, update on server
        const response = await fetch("/api/cart", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ productId, quantity }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            dispatch({ type: "SET_CART", payload: data.cart });
          }
        } else {
          throw new Error("Failed to update server cart item");
        }
      } else {
        // User not authenticated, update local cart
        const currentCart = state.cart || { items: [] };
        const itemIndex = currentCart.items.findIndex(
          (item) => item.product._id === productId
        );

        if (itemIndex >= 0) {
          if (quantity === 0) {
            // Remove item
            currentCart.items.splice(itemIndex, 1);
          } else {
            // Update quantity
            currentCart.items[itemIndex].quantity = quantity;
          }

          const updatedCart = {
            ...currentCart,
            updatedAt: new Date().toISOString(),
          };
          dispatch({ type: "SET_CART", payload: updatedCart });
          setLocalCart(updatedCart);
        }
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
    try {
      dispatch({ type: "SET_LOADING", payload: true });

      if (user) {
        // User is authenticated, remove from server
        const response = await fetch("/api/cart", {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            dispatch({ type: "SET_CART", payload: data.cart });
          }
        } else {
          throw new Error("Failed to remove item from server cart");
        }
      } else {
        // User not authenticated, remove from local cart
        const currentCart = state.cart || { items: [] };
        const updatedItems = currentCart.items.filter(
          (item) => item.product._id !== productId
        );
        const updatedCart = {
          ...currentCart,
          items: updatedItems,
          updatedAt: new Date().toISOString(),
        };
        dispatch({ type: "SET_CART", payload: updatedCart });
        setLocalCart(updatedCart);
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

  const clearCart = () => {
    if (user) {
      // User is authenticated, clear server cart
      fetch("/api/cart", {
        method: "DELETE",
        credentials: "include",
      }).catch((error) => {
        console.error("Error clearing server cart:", error);
      });
    } else {
      // User not authenticated, clear local cart
      clearLocalCart();
    }
    dispatch({ type: "CLEAR_CART" });
  };

  const getCartItemCount = (): number => {
    if (!state.cart || !state.cart.items) return 0;
    return state.cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  const getCartTotal = (): number => {
    if (!state.cart || !state.cart.items) return 0;
    return state.cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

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
