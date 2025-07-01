"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Download, ShoppingBag } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { useCart } from "@/components/providers/cart-provider";
import { appToast } from "@/lib/toast-config";
import { useRouter } from "next/navigation";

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

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const paymentIntent = searchParams.get("payment_intent");
  const redirectStatus = searchParams.get("redirect_status");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { clearCart } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    } else if (paymentIntent && redirectStatus === "succeeded") {
      handleStripePaymentSuccess();
    } else {
      setLoading(false);
    }
  }, [orderId, paymentIntent, redirectStatus]);

  const handleStripePaymentSuccess = async () => {
    try {
      console.log("Starting Stripe payment success handling...");

      // First, test if user is authenticated
      const authTestResponse = await fetch("/api/orders", {
        method: "GET",
        credentials: "include",
      });

      if (authTestResponse.status === 401) {
        console.error("User not authenticated");
        toast.error("Please log in again to complete your order.");
        appToast.authError();
        router.push("/login");
        setLoading(false);
        return;
      }

      // Get cart data from localStorage (try main cart first, then backup)
      let cartData = localStorage.getItem("cart");
      const cartBackup = localStorage.getItem("checkout_cart_backup");
      const userData = localStorage.getItem("user");

      console.log("Cart data:", cartData);
      console.log("Cart backup:", cartBackup);
      console.log("User data:", userData);

      // Use backup cart if main cart is not available
      if (!cartData && cartBackup) {
        console.log("Using backup cart data");
        cartData = cartBackup;
      }

      if (!cartData || !userData) {
        console.error("Missing cart or user data");
        toast.error(
          "Cart or user data not found. Please try again or contact support."
        );
        appToast.error(
          "Cart or user data not found. Please try again or contact support."
        );
        setLoading(false);
        return;
      }

      const cart = JSON.parse(cartData);
      const user = JSON.parse(userData);

      console.log("Parsed cart:", cart);
      console.log("Parsed user:", user);

      // Get shipping address from localStorage (stored during checkout)
      const shippingAddress = localStorage.getItem("checkout_shipping_address");

      console.log("Shipping address from localStorage:", shippingAddress);

      if (!shippingAddress) {
        console.error("Shipping address not found in localStorage");
        toast.error(
          "Shipping address not found. Please try again or contact support."
        );
        appToast.error(
          "Shipping address not found. Please try again or contact support."
        );
        setLoading(false);
        return;
      }

      const address = JSON.parse(shippingAddress);
      console.log("Parsed shipping address:", address);

      // Validate cart items
      if (!cart.items || cart.items.length === 0) {
        console.error("No items in cart");
        toast.error("No items found in cart. Please try again.");
        appToast.error("No items found in cart. Please try again.");
        router.push("/products");
        setLoading(false);
        return;
      }

      // Calculate totals
      const subtotal = cart.items.reduce(
        (sum: number, item: any) => sum + item.price * item.quantity,
        0
      );
      const total = subtotal; // Remove tax and shipping

      console.log("Calculated totals - subtotal:", subtotal, "total:", total);

      // Create order data
      const orderData = {
        items: cart.items
          .filter((item: any) => item.product)
          .map((item: any) => ({
            productId: item.product._id,
            name: item.product.name,
            price: item.price,
            quantity: item.quantity,
            image: item.product.image,
          })),
        shippingAddress: address,
        paymentMethod: "stripe",
        stripePaymentIntentId: paymentIntent,
        subtotal,
        tax: 0,
        shipping: 0,
        total,
        notes: localStorage.getItem("checkout_notes") || "",
      };

      console.log("Order data to be sent:", orderData);

      // Create order - authentication will be handled by cookies automatically
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
        body: JSON.stringify(orderData),
      });

      if (!user) {
        toast.error("Please log in again to complete your order.");
        appToast.authError();
        router.push("/login");
        return;
      }

      if (response.ok) {
        const result = await response.json();
        setOrder(result.order);
        toast.success("Order created successfully!");
        appToast.orderPlaced(result.order.orderNumber);
      } else {
        toast.error("Failed to create order. Please contact support.");
        appToast.error("Failed to create order. Please contact support.");
      }

      // Clear cart and checkout data
      localStorage.removeItem("cart");
      localStorage.removeItem("checkout_cart_backup");
      localStorage.removeItem("checkout_shipping_address");
      localStorage.removeItem("checkout_notes");

      // Also clear cart from context
      await clearCart();
    } catch (error) {
      console.error("Error fetching order:", error);
      toast.error("Failed to fetch order");
      appToast.error("Failed to fetch order");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      const data = await response.json();

      if (response.ok) {
        setOrder(data.order);
      } else {
        toast.error("Failed to fetch order");
        appToast.error("Failed to fetch order");
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      toast.error("Failed to fetch order");
      appToast.error("Failed to fetch order");
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoice = async () => {
    if (!order?._id) return;

    try {
      // Open invoice in new tab instead of downloading
      window.open(`/api/orders/${order._id}/invoice`, "_blank");
    } catch (error) {
      console.error("Failed to open invoice:", error);
      toast.error("Failed to open invoice");
      appToast.error("Failed to open invoice");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <span className="text-lg">Processing your order...</span>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Order Not Found</h1>
          <p className="text-muted-foreground mb-6">
            The order you're looking for doesn't exist or you don't have
            permission to view it.
          </p>
          <Button asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-8">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground">
          Thank you for your order. We'll send you an email confirmation
          shortly.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Order ID:</span>
                  <span>{order._id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Order Number:</span>
                  <span>{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Payment Method:</span>
                  <span className="capitalize">{order.paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Payment Status:</span>
                  <span
                    className={`capitalize ${
                      order.paymentStatus === "paid"
                        ? "text-green-600"
                        : order.paymentStatus === "pending"
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Order Status:</span>
                  <span className="capitalize">{order.orderStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Date:</span>
                  <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-medium">Shipping Address:</div>
                <div className="text-sm text-muted-foreground">
                  <div>{order.shippingAddress.name}</div>
                  <div>{order.shippingAddress.email}</div>
                  <div>{order.shippingAddress.phone}</div>
                  <div>{order.shippingAddress.address}</div>
                  <div>
                    {order.shippingAddress.city},{" "}
                    {order.shippingAddress.postalCode}
                  </div>
                  <div>{order.shippingAddress.country}</div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="border-t pt-4">
              <h3 className="font-medium mb-3">Order Items:</h3>
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted">
                      <Image
                        src={item.image || "/placeholder.png"}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{item.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Qty: {item.quantity}
                      </div>
                    </div>
                    <div className="font-semibold">
                      Rs.{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rs.{order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>Rs.{order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-4">
        <Button onClick={downloadInvoice} className="flex-1">
          <Download className="h-4 w-4 mr-2" />
          View Invoice
        </Button>
        <Button variant="outline" asChild className="flex-1">
          <Link href="/products">
            <ShoppingBag className="h-4 w-4 mr-2" />
            Continue Shopping
          </Link>
        </Button>
      </div>
    </div>
  );
}
