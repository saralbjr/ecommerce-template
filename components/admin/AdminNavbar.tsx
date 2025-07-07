"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Bell,
  Package,
  AlertTriangle,
  Clock,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "order" | "stock";
  title: string;
  message: string;
  time: string;
  link?: string;
  isRead: boolean;
}

interface Order {
  _id: string;
  orderNumber: string;
  createdAt: string;
  total: number;
  orderStatus: string;
}

interface LowStockProduct {
  _id: string;
  name: string;
  stock: number;
  lowStockThreshold: number;
  sku: string;
}

export default function AdminNavbar() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Get dismissed notification IDs from localStorage
  const getDismissedNotifications = (): string[] => {
    if (typeof window === "undefined") return [];
    const dismissed = localStorage.getItem("dismissedNotifications");
    return dismissed ? JSON.parse(dismissed) : [];
  };

  // Save dismissed notification IDs to localStorage
  const saveDismissedNotifications = (dismissedIds: string[]) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      "dismissedNotifications",
      JSON.stringify(dismissedIds)
    );
  };

  // Add notification ID to dismissed list
  const dismissNotification = (notificationId: string) => {
    const dismissed = getDismissedNotifications();
    if (!dismissed.includes(notificationId)) {
      dismissed.push(notificationId);
      saveDismissedNotifications(dismissed);
    }
  };

  // Fetch real notifications
  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Get dismissed notification IDs
      const dismissedIds = getDismissedNotifications();

      // Fetch recent orders (last 24 hours)
      const ordersResponse = await fetch(
        "/api/admin/orders?limit=5&sortBy=createdAt&sortOrder=desc"
      );
      const ordersData = await ordersResponse.json();

      // Fetch low stock products
      const lowStockResponse = await fetch(
        "/api/admin/products?limit=10&stockFilter=low"
      );
      const lowStockData = await lowStockResponse.json();

      const newNotifications: Notification[] = [];

      // Add recent orders as notifications (filter out dismissed ones)
      if (ordersData.success && ordersData.orders) {
        ordersData.orders.slice(0, 3).forEach((order: Order) => {
          const notificationId = `order-${order._id}`;

          // Skip if this notification was dismissed
          if (dismissedIds.includes(notificationId)) return;

          const orderDate = new Date(order.createdAt);
          const timeAgo = getTimeAgo(orderDate);

          newNotifications.push({
            id: notificationId,
            type: "order",
            title: `New Order #${order.orderNumber}`,
            message: `Order received for Rs.${order.total.toFixed(2)}`,
            time: timeAgo,
            link: `/admin/orders/${order._id}`,
            isRead: false,
          });
        });
      }

      // Add low stock alerts (filter out dismissed ones)
      if (lowStockData.success && lowStockData.products) {
        lowStockData.products
          .slice(0, 3)
          .forEach((product: LowStockProduct) => {
            const notificationId = `stock-${product._id}`;

            // Skip if this notification was dismissed
            if (dismissedIds.includes(notificationId)) return;

            newNotifications.push({
              id: notificationId,
              type: "stock",
              title: `Low Stock Alert`,
              message: `${product.name} (${product.stock} left)`,
              time: "Just now",
              link: `/admin/products/inventory`,
              isRead: false,
            });
          });
      }

      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter((n) => !n.isRead).length);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setError("Failed to load notifications");
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  // Get time ago string
  const getTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  // Mark notification as read and remove it permanently
  const markAsRead = (notificationId: string) => {
    dismissNotification(notificationId);
    setNotifications((prev) =>
      prev.filter((notif) => notif.id !== notificationId)
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  // Mark all as read and remove them permanently
  const markAllAsRead = () => {
    // Add all current notification IDs to dismissed list
    notifications.forEach((notif) => dismissNotification(notif.id));
    setNotifications([]);
    setUnreadCount(0);
  };

  // Delete a notification permanently
  const deleteNotification = (notificationId: string) => {
    dismissNotification(notificationId);
    setNotifications((prev) =>
      prev.filter((notif) => notif.id !== notificationId)
    );
    setUnreadCount((prev) => {
      const notif = notifications.find((n) => n.id === notificationId);
      return notif && !notif.isRead ? Math.max(0, prev - 1) : prev;
    });
  };

  // Helper function to convert time string to minutes for sorting
  const getTimeInMinutes = (timeStr: string): number => {
    if (timeStr === "Just now") return 0;
    if (timeStr.includes("m ago")) {
      return parseInt(timeStr.replace("m ago", ""));
    }
    if (timeStr.includes("h ago")) {
      return parseInt(timeStr.replace("h ago", "")) * 60;
    }
    if (timeStr.includes("d ago")) {
      return parseInt(timeStr.replace("d ago", "")) * 1440;
    }
    return 999999; // Default for unknown formats
  };

  // Sort notifications: unread first, then by time (newest first)
  const sortedNotifications = notifications.sort((a, b) => {
    // First sort by read status (unread first)
    if (!a.isRead && b.isRead) return -1;
    if (a.isRead && !b.isRead) return 1;

    // Then sort by time (newest first)
    const timeA = getTimeInMinutes(a.time);
    const timeB = getTimeInMinutes(b.time);
    return timeA - timeB;
  });

  useEffect(() => {
    fetchNotifications();
    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className="w-full h-16 flex items-center justify-between px-6 bg-white text-gray-900 shadow-sm border-b border-gray-100">
      {/* Logo */}
      <Link
        href="/admin"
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
    </nav>
  );
}
