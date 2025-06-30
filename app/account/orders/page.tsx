"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Package, Eye, RefreshCw, XCircle, X } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";

interface User {
  _id: string;
  name: string;
  email: string;
}

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface ShippingAddress {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: "stripe" | "cod";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  createdAt: string;
}

export default function OrdersPage() {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [previousOrders, setPreviousOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<{
    id: string;
    number: string;
  } | null>(null);

  const router = useRouter();

  // Check if user is logged in and fetch orders
  useEffect(() => {
    const userJson = localStorage.getItem("user");

    if (!userJson) {
      router.push("/login");
      return;
    }

    try {
      const userData = JSON.parse(userJson);
      setUser(userData);
      fetchOrders();
    } catch (error) {
      console.error("Failed to parse user data", error);
      localStorage.removeItem("user");
      router.push("/login");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  // Auto-refresh orders every 30 seconds
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      fetchOrders();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  // Check for order status changes
  useEffect(() => {
    if (previousOrders.length > 0 && orders.length > 0) {
      orders.forEach((currentOrder) => {
        const previousOrder = previousOrders.find(
          (prev) => prev._id === currentOrder._id
        );

        if (
          previousOrder &&
          previousOrder.orderStatus !== currentOrder.orderStatus
        ) {
          toast.success(
            `Order #${currentOrder.orderNumber} status updated to ${currentOrder.orderStatus}`
          );
        }
      });
    }

    setPreviousOrders(orders);
  }, [orders]);

  // Fetch user orders
  const fetchOrders = async (showLoading = true) => {
    if (showLoading) {
      setIsLoadingOrders(true);
    }
    setIsRefreshing(true);

    try {
      const response = await fetch("/api/orders", {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          // User not authenticated, redirect to login
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();
      if (data.success) {
        setOrders(data.orders || []);
      } else {
        throw new Error(data.error || "Failed to fetch orders");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setIsLoadingOrders(false);
      setIsRefreshing(false);
    }
  };

  // Manual refresh function
  const handleRefresh = () => {
    fetchOrders(false);
    toast.success("Orders refreshed");
  };

  // Cancel order function
  const handleCancelOrder = async (orderId: string, orderNumber: string) => {
    setCancellingOrder(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel order");
      }

      toast.success(
        `Order #${orderNumber} cancellation requested successfully`
      );

      // Refresh orders to show updated status
      fetchOrders(false);
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to cancel order"
      );
    } finally {
      setCancellingOrder(null);
    }
  };

  const openCancelModal = (orderId: string, orderNumber: string) => {
    setOrderToCancel({ id: orderId, number: orderNumber });
    setShowCancelModal(true);
  };

  const confirmCancelOrder = async () => {
    if (orderToCancel) {
      await handleCancelOrder(orderToCancel.id, orderToCancel.number);
      setOrderToCancel(null);
    }
  };

  // Check if order can be cancelled
  const canCancelOrder = (order: Order) => {
    return ["pending", "processing"].includes(order.orderStatus);
  };

  // Function to render status badge with appropriate color
  const renderStatusBadge = (status: string) => {
    const statusConfig = {
      pending: {
        className:
          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
        label: "Pending",
      },
      processing: {
        className:
          "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
        label: "Processing",
      },
      shipped: {
        className:
          "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
        label: "Shipped",
      },
      delivered: {
        className:
          "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
        label: "Delivered",
      },
      cancelled: {
        className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
        label: "Cancelled",
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

    return (
      <Badge className={config.className} variant="outline">
        {config.label}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center min-h-[70vh]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto px-4 py-24">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Your Orders</h1>
              <p className="text-muted-foreground">
                View and track your order history
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>

          {isLoadingOrders ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p>Loading your orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-lg">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No orders yet</h3>
              <p className="text-muted-foreground mb-6">
                You haven't placed any orders yet.
              </p>
              <Button asChild>
                <Link href="/products">Start Shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="border rounded-lg overflow-hidden"
                >
                  <div className="bg-muted p-4 flex flex-col sm:flex-row justify-between sm:items-center">
                    <div className="mb-2 sm:mb-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          Order #{order.orderNumber}
                        </h3>
                        {renderStatusBadge(order.orderStatus)}
                        {isRefreshing && (
                          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Placed on{" "}
                        {format(new Date(order.createdAt), "MMMM d, yyyy")}
                      </p>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Total:</span>
                      <span className="font-semibold ml-2">
                        Rs.{order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-medium mb-2">Items</h4>
                    <div className="space-y-3">
                      {order.items.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center py-2 border-b last:border-b-0"
                        >
                          <div>
                            <p>{item.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Qty: {item.quantity} × Rs.{item.price.toFixed(2)}
                            </p>
                          </div>
                          <div className="font-medium">
                            Rs.{(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-muted p-4 flex justify-between items-center">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/order-success?orderId=${order._id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Link>
                      </Button>
                      {canCancelOrder(order) && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openCancelModal(order._id, order.orderNumber)
                          }
                          disabled={cancellingOrder === order._id}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          {cancellingOrder === order._id ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          ) : (
                            <X className="h-4 w-4 mr-2" />
                          )}
                          Cancel Order
                        </Button>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {canCancelOrder(order) && (
                        <span className="text-xs">
                          * Orders can only be cancelled while pending or
                          processing
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showCancelModal}
        onClose={() => {
          setShowCancelModal(false);
          setOrderToCancel(null);
        }}
        onConfirm={confirmCancelOrder}
        title="Cancel Order"
        description={
          orderToCancel
            ? `Are you sure you want to cancel order #${orderToCancel.number}? This action cannot be undone.`
            : "Are you sure you want to cancel this order? This action cannot be undone."
        }
        confirmText="Cancel Order"
        cancelText="Keep Order"
        variant="warning"
      />
    </>
  );
}
