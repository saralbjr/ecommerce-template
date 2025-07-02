import React from "react";
import Link from "next/link";
import { ShoppingBag, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@/components/ui/drawer";

// Mock notifications (replace with real data fetching later)
const mockNotifications = [
  {
    type: "order",
    message: "New order #ORD-20240601-001 received!",
    time: "2 min ago",
  },
  {
    type: "stock",
    message: "Low stock: Sunscreen SPF 50 (3 left)",
    time: "10 min ago",
  },
  {
    type: "stock",
    message: "Low stock: Vitamin C Serum (1 left)",
    time: "1 hour ago",
  },
];

export default function AdminNavbar() {
  return (
    <nav className="w-full h-16 flex items-center justify-between px-6 bg-white text-gray-900 shadow-md z-50 border-b">
      {/* Logo (copied from user navbar) */}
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
      {/* Notification Bell */}
      <Drawer direction="right">
        <DrawerTrigger asChild>
          <Button
            variant="ghost"
            className="relative p-2 rounded-full hover:bg-gray-100"
            aria-label="Notifications"
          >
            <Bell className="h-6 w-6" />
            {/* Notification dot */}
            <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          </Button>
        </DrawerTrigger>
        <DrawerContent
          className="max-w-md w-full right-0 fixed bg-white text-gray-900 border-l border-gray-200 shadow-xl h-full flex flex-col animate-slide-in-right"
          style={{ top: "4rem" }}
        >
          <DrawerHeader>
            <DrawerTitle>Notifications</DrawerTitle>
            <DrawerDescription>
              Stay updated with new orders and stock alerts.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
            {mockNotifications.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                No notifications
              </div>
            ) : (
              mockNotifications.map((notif, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-100 border border-gray-200"
                >
                  <div>
                    {notif.type === "order" ? (
                      <span className="inline-block bg-blue-600 text-white text-xs px-2 py-0.5 rounded mr-2">
                        Order
                      </span>
                    ) : (
                      <span className="inline-block bg-yellow-500 text-white text-xs px-2 py-0.5 rounded mr-2">
                        Stock
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">{notif.message}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {notif.time}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          <DrawerClose asChild>
            <Button variant="outline" className="m-4">
              Close
            </Button>
          </DrawerClose>
        </DrawerContent>
      </Drawer>
    </nav>
  );
}

// Add animation for right-to-left slide-in
// In your global CSS (e.g., styles/globals.css), add:
// .animate-slide-in-right {
//   animation: slideInRight 0.3s cubic-bezier(0.4, 0, 0.2, 1);
// }
// @keyframes slideInRight {
//   from { transform: translateX(100%); }
//   to { transform: translateX(0); }
// }
