"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import { appToast } from "@/lib/toast-config";
import { useAuth } from "./auth-provider";

interface WishlistItem {
  _id?: string;
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
    description: string;
    category: string;
    stock: number;
  };
  addedAt: string;
}

interface Wishlist {
  _id?: string;
  user?: string;
  items: WishlistItem[];
  updatedAt?: string;
}

interface WishlistContextType {
  wishlist: Wishlist | null;
  isLoading: boolean;
  addToWishlist: (productId: string, product?: any) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

// Local storage helpers
const getLocalWishlist = (): Wishlist => {
  if (typeof window === "undefined") return { items: [] };
  const wishlistJson = localStorage.getItem("localWishlist");
  return wishlistJson ? JSON.parse(wishlistJson) : { items: [] };
};

const setLocalWishlist = (wishlist: Wishlist) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("localWishlist", JSON.stringify(wishlist));
};

const clearLocalWishlist = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("localWishlist");
};

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  // Load wishlist on mount and when user changes
  useEffect(() => {
    loadWishlist();
  }, [user]);

  const loadWishlist = async () => {
    try {
      setIsLoading(true);

      if (user) {
        // User is authenticated, fetch from server
        const response = await fetch("/api/wishlist", {
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          if (
            data.success &&
            data.wishlist &&
            data.wishlist.items &&
            data.wishlist.items.length > 0
          ) {
            // Server has wishlist data, use it and clear local wishlist
            setWishlist(data.wishlist);
            clearLocalWishlist();
          } else {
            // Server has no wishlist data, check if we have local wishlist data
            const localWishlist = getLocalWishlist();
            if (localWishlist.items && localWishlist.items.length > 0) {
              // Use local wishlist data
              setWishlist(localWishlist);
            } else {
              // No wishlist data anywhere
              setWishlist({ items: [] });
            }
          }
        } else {
          // Server error, fall back to local wishlist
          const localWishlist = getLocalWishlist();
          setWishlist(localWishlist);
        }
      } else {
        // User not authenticated, use local wishlist
        const localWishlist = getLocalWishlist();
        setWishlist(localWishlist);
      }
    } catch (error) {
      console.error("Failed to load wishlist:", error);
      // Fall back to local wishlist on error
      const localWishlist = getLocalWishlist();
      setWishlist(localWishlist);
    } finally {
      setIsLoading(false);
    }
  };

  const addToWishlist = async (productId: string, product?: any) => {
    try {
      if (user) {
        // User is authenticated, add to server
        const response = await fetch("/api/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ productId }),
        });

        const data = await response.json();

        if (response.ok) {
          setWishlist(data.wishlist);
          toast.success("Added to wishlist!");
          appToast.addToWishlist(data.wishlist.items[0].product.name);
        } else {
          toast.error(data.error || "Failed to add to wishlist");
          appToast.error(data.error || "Failed to add to wishlist");
        }
      } else {
        // User not authenticated, add to local wishlist
        if (!product) {
          toast.error("Product data required for local wishlist");
          return;
        }

        const currentWishlist = wishlist || { items: [] };
        const existingItem = currentWishlist.items.find(
          (item) => item.product._id === productId
        );

        if (!existingItem) {
          const newItem: WishlistItem = {
            product: {
              _id: product._id,
              name: product.name,
              price: product.price,
              image: product.image,
              description: product.description,
              category: product.category,
              stock: product.stock,
            },
            addedAt: new Date().toISOString(),
          };

          const updatedWishlist = {
            ...currentWishlist,
            items: [...currentWishlist.items, newItem],
            updatedAt: new Date().toISOString(),
          };

          setWishlist(updatedWishlist);
          setLocalWishlist(updatedWishlist);
          toast.success("Added to wishlist!");
          appToast.addToWishlist(product.name);
        } else {
          toast.error("Item already in wishlist");
        }
      }
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      toast.error("Failed to add to wishlist");
      appToast.error("Failed to add to wishlist");
    }
  };

  const removeFromWishlist = async (productId: string) => {
    try {
      if (user) {
        // User is authenticated, remove from server
        const response = await fetch("/api/wishlist", {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        if (response.ok) {
          const data = await response.json();
          setWishlist(data.wishlist);
          toast.success("Removed from wishlist!");
          appToast.removeFromWishlist("Product");
        } else {
          const data = await response.json();
          toast.error(data.error || "Failed to remove from wishlist");
          appToast.error(data.error || "Failed to remove from wishlist");
        }
      } else {
        // User not authenticated, remove from local wishlist
        const currentWishlist = wishlist || { items: [] };
        const updatedItems = currentWishlist.items.filter(
          (item) => item.product._id !== productId
        );
        const updatedWishlist = {
          ...currentWishlist,
          items: updatedItems,
          updatedAt: new Date().toISOString(),
        };

        setWishlist(updatedWishlist);
        setLocalWishlist(updatedWishlist);
        toast.success("Removed from wishlist!");
        appToast.removeFromWishlist("Product");
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      toast.error("Failed to remove from wishlist");
      appToast.error("Failed to remove from wishlist");
    }
  };

  const isInWishlist = (productId: string): boolean => {
    if (!wishlist || !wishlist.items) return false;
    return wishlist.items.some((item) => item.product._id === productId);
  };

  const clearWishlist = async () => {
    try {
      if (user) {
        // User is authenticated, clear server wishlist
        const response = await fetch("/api/wishlist", {
          method: "DELETE",
          credentials: "include",
        });

        if (response.ok) {
          setWishlist({ items: [] });
          toast.success("Wishlist cleared!");
          appToast.wishlistCleared();
        } else {
          toast.error("Failed to clear wishlist");
          appToast.error("Failed to clear wishlist");
        }
      } else {
        // User not authenticated, clear local wishlist
        setWishlist({ items: [] });
        clearLocalWishlist();
        toast.success("Wishlist cleared!");
        appToast.wishlistCleared();
      }
    } catch (error) {
      console.error("Error clearing wishlist:", error);
      toast.error("Failed to clear wishlist");
      appToast.error("Failed to clear wishlist");
    }
  };

  const refreshWishlist = async () => {
    await loadWishlist();
  };

  const value: WishlistContextType = {
    wishlist,
    isLoading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    clearWishlist,
    refreshWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
