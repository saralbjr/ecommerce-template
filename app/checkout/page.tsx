"use client";

import { useCart } from "@/components/providers/cart-provider";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { getStripe } from "@/lib/stripe";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { appToast } from "@/lib/toast-config";

type PaymentMethod = "stripe" | "cod";

interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  notes: string;
}

// Stripe-specific checkout form
function StripeCheckoutForm({
  form,
  setForm,
  handleChange,
  calculateTotals,
  loading,
  setLoading,
}: {
  form: CheckoutForm;
  setForm: (form: CheckoutForm) => void;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  calculateTotals: () => {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
  };
  loading: boolean;
  setLoading: (loading: boolean) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { cart, clearCart } = useCart();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!stripe || !elements) {
        toast.error("Stripe not loaded");
        appToast.error("Stripe not loaded");
        return;
      }

      // Store shipping address and notes in localStorage for retrieval after payment
      const shippingData = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        postalCode: form.postalCode,
        country: form.country,
      };

      console.log("Storing shipping data:", shippingData);
      localStorage.setItem(
        "checkout_shipping_address",
        JSON.stringify(shippingData)
      );
      localStorage.setItem("checkout_notes", form.notes);

      // Also store cart data as backup
      console.log("Storing cart data as backup:", cart);
      localStorage.setItem("checkout_cart_backup", JSON.stringify(cart));

      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/order-success`,
        },
      });

      if (error) {
        console.error("Payment error:", error);
        toast.error(error.message || "Payment failed");
        appToast.error(error.message || "Payment failed");
        return;
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error(error instanceof Error ? error.message : "Checkout failed");
      appToast.error(
        error instanceof Error ? error.message : "Checkout failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Shipping Information */}
      <Card>
        <CardHeader>
          <CardTitle>Shipping Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              name="city"
              value={form.city}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postalCode">Postal Code *</Label>
            <Input
              id="postalCode"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country *</Label>
            <Input
              id="country"
              name="country"
              value={form.country}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="notes">Order Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Any special instructions..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading
          ? "Processing..."
          : `Place Order - Rs.${calculateTotals().total.toFixed(2)}`}
      </Button>
    </form>
  );
}

// COD-specific checkout form
function CODCheckoutForm({
  form,
  setForm,
  handleChange,
  calculateTotals,
  loading,
  setLoading,
}: {
  form: CheckoutForm;
  setForm: (form: CheckoutForm) => void;
  handleChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  calculateTotals: () => {
    subtotal: number;
    tax: number;
    shipping: number;
    total: number;
  };
  loading: boolean;
  setLoading: (loading: boolean) => void;
}) {
  const { cart, clearCart } = useCart();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { subtotal, tax, shipping, total } = calculateTotals();

      const orderData = {
        items:
          cart?.items
            .filter((item) => item.product)
            .map((item) => ({
              productId: item.product._id,
              name: item.product.name,
              price: item.price,
              quantity: item.quantity,
              image: item.product.image,
            })) || [],
        shippingAddress: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          postalCode: form.postalCode,
          country: form.country,
        },
        paymentMethod: "cod",
        subtotal,
        tax,
        shipping,
        total,
        notes: form.notes,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to create order");
      }

      toast.success("Order placed successfully!");
      appToast.orderPlaced(result.order._id);
      await clearCart();
      router.push(`/order-success?orderId=${result.order._id}`);
    } catch (error) {
      console.error("Order creation error:", error);
      toast.error(error instanceof Error ? error.message : "Checkout failed");
      appToast.error(
        error instanceof Error ? error.message : "Checkout failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Shipping Information */}
      <Card>
        <CardHeader>
          <CardTitle>Shipping Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              name="city"
              value={form.city}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postalCode">Postal Code *</Label>
            <Input
              id="postalCode"
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country *</Label>
            <Input
              id="country"
              name="country"
              value={form.country}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="notes">Order Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Any special instructions..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 border rounded-lg bg-muted">
            <p className="text-sm text-muted-foreground">
              Pay with cash when your order is delivered.
            </p>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading
          ? "Processing..."
          : `Place Order - Rs.${calculateTotals().total.toFixed(2)}`}
      </Button>
    </form>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [stripePromise, setStripePromise] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<CheckoutForm>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    notes: "",
  });
  const { cart, getCartTotal } = useCart();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const calculateTotals = () => {
    const subtotal = getCartTotal();
    const total = subtotal; // Remove tax and shipping
    return { subtotal, tax: 0, shipping: 0, total };
  };

  useEffect(() => {
    // Check for user in localStorage
    const userJson = localStorage.getItem("user");
    if (!userJson) {
      router.replace("/login?redirect=/checkout");
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  useEffect(() => {
    // Initialize Stripe
    const initStripe = async () => {
      const stripe = await getStripe();
      setStripePromise(stripe);
    };
    initStripe();
  }, []);

  useEffect(() => {
    // Create payment intent for Stripe
    if (paymentMethod === "stripe" && cart?.items && cart.items.length > 0) {
      const createPaymentIntent = async () => {
        try {
          const response = await fetch("/api/payment/create-payment-intent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              amount: getCartTotal(),
              currency: "inr",
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            if (data.error && data.error.includes("Stripe is not configured")) {
              toast.error(
                "Stripe payment is not available. Please use COD instead."
              );
              setPaymentMethod("cod");
              return;
            }
            throw new Error(data.error || "Failed to create payment intent");
          }

          if (data.clientSecret) {
            setClientSecret(data.clientSecret);
          }
        } catch (error) {
          console.error("Failed to create payment intent:", error);
          toast.error("Failed to initialize payment. Please try COD instead.");
          appToast.error(
            "Failed to initialize payment. Please try COD instead."
          );
          setPaymentMethod("cod");
        }
      };

      createPaymentIntent();
    }
  }, [paymentMethod, cart, getCartTotal]);

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="text-lg">Checking authentication...</span>
      </div>
    );
  }

  const { subtotal, tax, shipping, total } = (() => {
    const subtotal = getCartTotal();
    const total = subtotal; // Remove tax and shipping
    return { subtotal, tax: 0, shipping: 0, total };
  })();

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Checkout Form */}
        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(value: PaymentMethod) =>
                  setPaymentMethod(value)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cod" id="cod" />
                  <Label htmlFor="cod">Cash on Delivery (COD)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="stripe" id="stripe" />
                  <Label htmlFor="stripe">Credit/Debit Card</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {paymentMethod === "stripe" && clientSecret && stripePromise ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripeCheckoutForm
                form={form}
                setForm={setForm}
                handleChange={handleChange}
                calculateTotals={calculateTotals}
                loading={loading}
                setLoading={setLoading}
              />
            </Elements>
          ) : (
            <CODCheckoutForm
              form={form}
              setForm={setForm}
              handleChange={handleChange}
              calculateTotals={calculateTotals}
              loading={loading}
              setLoading={setLoading}
            />
          )}
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart?.items && cart.items.length > 0 ? (
                <>
                  {cart.items
                    .filter((item) => item.product)
                    .map((item) => (
                      <div
                        key={item.product._id}
                        className="flex items-center gap-4"
                      >
                        <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted">
                          <Image
                            src={item.product.image || "/placeholder.png"}
                            alt={item.product.name || "Product"}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {item.product.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Qty: {item.quantity}
                          </div>
                        </div>
                        <div className="font-semibold">
                          Rs.{(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>Rs.{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span>Rs.{total.toFixed(2)}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted-foreground">
                  Your cart is empty.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
