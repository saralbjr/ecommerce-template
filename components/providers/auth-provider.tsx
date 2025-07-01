"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface User {
  _id: string;
  name: string;
  email: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (userData: User) => void;
  logout: () => void;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const userJson = localStorage.getItem("user");
        if (userJson) {
          const userData = JSON.parse(userJson);
          setUser(userData);
        }
      } catch (error) {
        console.error("Failed to parse user data", error);
        localStorage.removeItem("user");
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  // Listen for storage changes (when user logs in/out in another tab)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "user") {
        if (e.newValue) {
          try {
            setUser(JSON.parse(e.newValue));
          } catch (error) {
            console.error("Failed to parse user data", error);
            setUser(null);
          }
        } else {
          setUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    // Trigger storage event for other tabs
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "user",
        newValue: JSON.stringify(userData),
      })
    );

    // Merge local cart and wishlist with server data
    mergeLocalDataWithServer();
  };

  const mergeLocalDataWithServer = async () => {
    try {
      // Merge local cart with server cart
      const localCart = localStorage.getItem("localCart");
      if (localCart) {
        const cartData = JSON.parse(localCart);
        if (cartData.items && cartData.items.length > 0) {
          // Send local cart items to server
          for (const item of cartData.items) {
            try {
              await fetch("/api/cart", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                  productId: item.product._id,
                  quantity: item.quantity,
                }),
              });
            } catch (error) {
              console.error("Failed to merge cart item:", error);
            }
          }
          // Clear local cart after successful merge
          localStorage.removeItem("localCart");
        }
      }

      // Merge local wishlist with server wishlist
      const localWishlist = localStorage.getItem("localWishlist");
      if (localWishlist) {
        const wishlistData = JSON.parse(localWishlist);
        if (wishlistData.items && wishlistData.items.length > 0) {
          // Send local wishlist items to server
          for (const item of wishlistData.items) {
            try {
              await fetch("/api/wishlist", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                  productId: item.product._id,
                }),
              });
            } catch (error) {
              console.error("Failed to merge wishlist item:", error);
            }
          }
          // Clear local wishlist after successful merge
          localStorage.removeItem("localWishlist");
        }
      }
    } catch (error) {
      console.error("Error merging local data with server:", error);
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout API call failed", error);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
      // Trigger storage event for other tabs
      window.dispatchEvent(
        new StorageEvent("storage", { key: "user", newValue: null })
      );
      router.push("/");
    }
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    // Trigger storage event for other tabs
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "user",
        newValue: JSON.stringify(userData),
      })
    );
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
