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
import {
  CheckCircle,
  CreditCard,
  Truck,
  User,
  Banknote,
  ShoppingCart,
} from "lucide-react";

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

// Progress indicator component
function CheckoutProgress({ currentStep }: { currentStep: number }) {
  const steps = [
    { icon: User, label: "Shipping", completed: currentStep >= 1 },
    { icon: CreditCard, label: "Payment", completed: currentStep >= 2 },
    { icon: CheckCircle, label: "Complete", completed: currentStep >= 3 },
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-center space-x-4">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                step.completed
                  ? "bg-primary border-primary text-white"
                  : "border-gray-300 text-gray-400"
              }`}
            >
              <step.icon className="w-5 h-5" />
            </div>
            <span
              className={`ml-2 text-sm font-medium ${
                step.completed ? "text-primary" : "text-gray-500"
              }`}
            >
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <div
                className={`w-8 h-0.5 mx-4 ${
                  step.completed ? "bg-primary" : "bg-gray-300"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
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
          <CardTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Shipping Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="h-11"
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
                className="h-11"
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
                className="h-11"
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
                className="h-11"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              className="h-11"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                className="h-11"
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
                className="h-11"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Order Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Any special instructions..."
              className="min-h-[80px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Payment Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading
          ? "Processing Payment..."
          : `Pay Rs.${calculateTotals().total.toFixed(2)}`}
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
          <CardTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5" />
            Shipping Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="h-11"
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
                className="h-11"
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
                className="h-11"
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
                className="h-11"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              className="h-11"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
                className="h-11"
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
                className="h-11"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Order Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Any special instructions..."
              className="min-h-[80px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="w-5 h-5" />
            Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 border rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              <Banknote className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-medium">Cash on Delivery (COD)</p>
                <p className="text-sm text-muted-foreground">
                  Pay with cash when your order is delivered.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading
          ? "Placing Order..."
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <span className="text-lg">Checking authentication...</span>
        </div>
      </div>
    );
  }

  const { subtotal, tax, shipping, total } = calculateTotals();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-center mb-2">Checkout</h1>
          <p className="text-center text-muted-foreground">
            Complete your purchase securely
          </p>
        </div>

        <CheckoutProgress currentStep={paymentMethod === "stripe" ? 2 : 1} />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Payment Method Selection - Mobile First */}
          <div className="xl:col-span-2 order-2 xl:order-1">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Choose Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value: PaymentMethod) =>
                    setPaymentMethod(value)
                  }
                  className="space-y-4"
                >
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <RadioGroupItem value="cod" id="cod" />
                    <div className="flex items-center gap-3 flex-1">
                      <Banknote className="w-6 h-6 text-green-600" />
                      <div>
                        <Label
                          htmlFor="cod"
                          className="text-base font-medium cursor-pointer"
                        >
                          Cash on Delivery (COD)
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Pay when you receive your order
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <RadioGroupItem value="stripe" id="stripe" />
                    <div className="flex items-center gap-3 flex-1">
                      <CreditCard className="w-6 h-6 text-blue-600" />
                      <div>
                        <Label
                          htmlFor="stripe"
                          className="text-base font-medium cursor-pointer"
                        >
                          Credit/Debit Card
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Secure payment with Stripe
                        </p>
                      </div>
                    </div>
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

          {/* Order Summary - Sticky on desktop */}
          <div className="xl:col-span-1 order-1 xl:order-2">
            <div className="xl:sticky xl:top-8">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart?.items && cart.items.length > 0 ? (
                    <>
                      <div className="max-h-64 overflow-y-auto space-y-3">
                        {cart.items
                          .filter((item) => item.product)
                          .map((item) => (
                            <div
                              key={item.product._id}
                              className="flex items-center gap-3"
                            >
                              <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                <Image
                                  src={item.product.image || "/placeholder.png"}
                                  alt={item.product.name || "Product"}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm truncate">
                                  {item.product.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Qty: {item.quantity}
                                </div>
                              </div>
                              <div className="font-semibold text-sm">
                                Rs.{(item.price * item.quantity).toFixed(2)}
                              </div>
                            </div>
                          ))}
                      </div>

                      <div className="border-t pt-4 space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal:</span>
                          <span>Rs.{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold border-t pt-3">
                          <span>Total:</span>
                          <span className="text-primary">
                            Rs.{total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p>Your cart is empty.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
