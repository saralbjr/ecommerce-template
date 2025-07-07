"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  X,
  UserCog,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import AdminNavbar from "@/components/admin/AdminNavbar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const pathname = usePathname();

  // Check if user is logged in and has admin access
  useEffect(() => {
    // Don't run auth check on the admin login page itself
    if (pathname === "/admin/login") {
      setIsLoading(false);
      return;
    }

    const userJson = localStorage.getItem("user");

    if (!userJson) {
      router.push("/admin/login");
      return;
    }

    try {
      const userData = JSON.parse(userJson) as User;

      if (userData.role !== "admin" && userData.role !== "superadmin") {
        router.push("/admin/login");
        return;
      }

      setUser(userData);
    } catch (error) {
      console.error("Failed to parse user data", error);
      localStorage.removeItem("user");
      router.push("/admin/login");
    } finally {
      setIsLoading(false);
    }
  }, [router, pathname]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      // Clear local storage
      localStorage.removeItem("user");

      // Redirect to login page
      router.push("/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  // Toggle collapsible items
  const toggleItem = (key: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Navigation items
  const navItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      title: "User Management",
      icon: <Users className="h-5 w-5" />,
      subitems: [
        { title: "All Users", href: "/admin/users" },
        { title: "Add User", href: "/admin/users/add" },
        { title: "Roles", href: "/admin/users/roles" },
      ],
    },
    {
      title: "Product Management",
      icon: <ShoppingBag className="h-5 w-5" />,
      subitems: [
        { title: "All Products", href: "/admin/products" },
        { title: "Add Product", href: "/admin/products/add" },
        { title: "Inventory", href: "/admin/products/inventory" },
      ],
    },
    {
      title: "Order Management",
      icon: <Package className="h-5 w-5" />,
      subitems: [
        { title: "All Orders", href: "/admin/orders" },
        { title: "Shipments", href: "/admin/orders/shipments" },
      ],
    },
    {
      title: "Settings",
      href: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Admin Navbar */}
      <div className="relative">
        <AdminNavbar />
        {/* Account Menu Icon */}
        <div className="absolute top-0 right-0 h-16 flex items-center pr-6">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none">
                <UserCog className="h-6 w-6 text-gray-700 dark:text-gray-200" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer"
              >
                <LogOut className="h-4 w-4 mr-2" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {navItems.map((item, index) => (
                <li key={index}>
                  {item.subitems ? (
                    <Collapsible
                      open={openItems[item.title] || false}
                      onOpenChange={() => toggleItem(item.title)}
                    >
                      <CollapsibleTrigger asChild>
                        <button className="flex items-center justify-between w-full p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                          <div className="flex items-center">
                            {item.icon}
                            <span className="ml-3">{item.title}</span>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              openItems[item.title]
                                ? "transform rotate-180"
                                : ""
                            }`}
                          />
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <ul className="mt-1 pl-6 space-y-1">
                          {item.subitems.map((subitem, subIndex) => (
                            <li key={subIndex}>
                              <Link
                                href={subitem.href}
                                className={`block p-2 rounded-md ${
                                  pathname === subitem.href
                                    ? "bg-gray-100 dark:bg-gray-700 font-medium"
                                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                                }`}
                              >
                                {subitem.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </CollapsibleContent>
                    </Collapsible>
                  ) : (
                    <Link
                      href={item.href}
                      className={`flex items-center p-2 rounded-md ${
                        pathname === item.href
                          ? "bg-gray-100 dark:bg-gray-700 font-medium"
                          : "hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      {item.icon}
                      <span className="ml-3">{item.title}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Mobile Sidebar */}
        {/* Notification-related Sheet components removed. If you want a mobile sidebar, implement a new one or use a different component. */}
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
