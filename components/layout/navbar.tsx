"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  User,
  LogIn,
  LogOut,
  Menu,
  X,
  Home,
  ShoppingBag,
  Sparkles,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CartModal } from "@/components/cart/cart-drawer";
import { WishlistModal } from "@/components/wishlist/wishlist-drawer";
import { cn } from "@/lib/utils";

interface User {
  _id: string;
  name: string;
  email: string;
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const pathname = usePathname();

  // Check if user is logged in
  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (userJson) {
      try {
        setUser(JSON.parse(userJson));
      } catch (error) {
        console.error("Failed to parse user data", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  // Handle logout
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      // Clear local storage
      localStorage.removeItem("user");
      setUser(null);

      // Redirect to home page
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  // Handle scroll events to change navbar appearance
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/", icon: <Home className="h-4 w-4" /> },
    {
      name: "Shop",
      href: "/products",
      icon: <ShoppingBag className="h-4 w-4" />,
    },
    {
      name: "Skin Quiz",
      href: "/skin-quiz",
      icon: <Sparkles className="h-4 w-4" />,
    },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out",
        isScrolled
          ? "bg-white/95 dark:bg-gray-950/95 backdrop-blur-md shadow-lg border-b border-gray-200/20 dark:border-gray-800/20 py-3"
          : "bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm py-5"
      )}
    >
      <div className="container mx-auto px-4">
        <nav className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center space-x-2 transition-all duration-300 hover:scale-105"
          >
            <div className="relative">
              <ShoppingBag className="h-7 w-7 text-primary transition-all duration-300 group-hover:rotate-12" />
              <div className="absolute -top-1 -right-1 h-3 w-3 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full animate-pulse"></div>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              Caress&Flawless
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cn(
                    "relative group flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:bg-gray-100 dark:hover:bg-gray-800",
                    isActive
                      ? "text-primary bg-primary/5"
                      : "text-gray-700 dark:text-gray-300 hover:text-primary"
                  )}
                >
                  <span className="transition-transform duration-300 group-hover:scale-110">
                    {link.icon}
                  </span>
                  <span>{link.name}</span>
                  {/* Active underline */}
                  {isActive && (
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-full animate-pulse"></div>
                  )}
                  {/* Hover underline */}
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-full transition-all duration-300 group-hover:w-8"></div>
                </Link>
              );
            })}
          </div>

          {/* User actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Wishlist modal */}
            <WishlistModal />

            {/* Cart modal */}
            <div className="relative">
              <CartModal />
            </div>

            {/* User menu / auth buttons */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative group transition-all duration-300 hover:scale-110"
                    aria-label="Account"
                  >
                    <User className="h-5 w-5 transition-all duration-300 group-hover:fill-blue-500 group-hover:text-blue-500" />
                    <div className="absolute -top-1 -right-1 h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-2">
                  <div className="p-3 bg-gradient-to-r from-primary/5 to-purple-500/5 rounded-lg mb-2">
                    <DropdownMenuLabel className="text-base font-semibold text-primary">
                      {user.name}
                    </DropdownMenuLabel>
                    <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                      {user.email}
                    </DropdownMenuLabel>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    asChild
                    className="rounded-lg hover:bg-primary/5"
                  >
                    <Link href="/account" className="flex items-center">
                      <User className="h-4 w-4 mr-2" />
                      My Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    className="rounded-lg hover:bg-primary/5"
                  >
                    <Link href="/account/orders" className="flex items-center">
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    asChild
                    className="rounded-lg hover:bg-primary/5"
                  >
                    <Link href="/wishlist" className="flex items-center">
                      <Heart className="h-4 w-4 mr-2" />
                      My Wishlist
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="rounded-lg hover:bg-red-500/10 text-red-600 dark:text-red-400"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  asChild
                  className="transition-all duration-300 hover:scale-105 hover:bg-primary/10"
                >
                  <Link href="/login" className="flex items-center">
                    <LogIn className="h-4 w-4 mr-2" />
                    Login
                  </Link>
                </Button>
                <Button
                  asChild
                  className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Menu"
                  className="transition-all duration-300 hover:scale-110 hover:bg-primary/10"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="sm:max-w-xs bg-white/95 dark:bg-gray-950/95 backdrop-blur-md"
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-8">
                    <Link
                      href="/"
                      className="group flex items-center space-x-2 transition-all duration-300 hover:scale-105"
                    >
                      <div className="relative">
                        <ShoppingBag className="h-6 w-6 text-primary transition-all duration-300 group-hover:rotate-12" />
                        <div className="absolute -top-1 -right-1 h-2 w-2 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full animate-pulse"></div>
                      </div>
                      <span className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                        Caress&Flawless
                      </span>
                    </Link>
                    <SheetTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Close menu"
                        className="transition-all duration-300 hover:scale-110 hover:bg-red-500/10"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </SheetTrigger>
                  </div>

                  <div className="space-y-2">
                    {navLinks.map((link) => {
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={link.name}
                          href={link.href}
                          className={cn(
                            "flex items-center py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300 group",
                            isActive
                              ? "bg-gradient-to-r from-primary/10 to-purple-500/10 text-primary border border-primary/20"
                              : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary"
                          )}
                        >
                          <span
                            className={cn(
                              "mr-3 transition-all duration-300",
                              isActive
                                ? "text-primary"
                                : "group-hover:scale-110"
                            )}
                          >
                            {link.icon}
                          </span>
                          {link.name}
                          {isActive && (
                            <div className="ml-auto h-2 w-2 bg-gradient-to-r from-primary to-purple-600 rounded-full animate-pulse"></div>
                          )}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-auto space-y-4 pt-6 border-t border-gray-200 dark:border-gray-800">
                    {/* Wishlist for mobile */}
                    <div className="px-4">
                      <WishlistModal />
                    </div>

                    {/* Cart modal for mobile */}
                    <div className="px-4">
                      <CartModal />
                    </div>

                    {user ? (
                      <>
                        <Link
                          href="/account"
                          className="flex items-center py-3 px-4 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary transition-all duration-300"
                        >
                          <User className="h-5 w-5 mr-3" />
                          My Account
                        </Link>
                        <Button
                          variant="ghost"
                          className="w-full justify-start px-4 py-3 rounded-xl hover:bg-red-500/10 text-red-600 dark:text-red-400 transition-all duration-300"
                          onClick={handleLogout}
                        >
                          <LogOut className="h-5 w-5 mr-3" />
                          Log out
                        </Button>
                      </>
                    ) : (
                      <div className="flex flex-col space-y-3 px-4">
                        <Button
                          variant="outline"
                          asChild
                          className="w-full rounded-xl transition-all duration-300 hover:scale-105"
                        >
                          <Link
                            href="/login"
                            className="w-full flex items-center justify-center"
                          >
                            <LogIn className="h-4 w-4 mr-2" />
                            Login
                          </Link>
                        </Button>
                        <Button
                          asChild
                          className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl rounded-xl"
                        >
                          <Link href="/signup" className="w-full">
                            Sign Up
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </div>
    </header>
  );
}
