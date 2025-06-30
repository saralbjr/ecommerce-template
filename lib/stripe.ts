import Stripe from "stripe";

// Check if Stripe keys are available
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

if (!STRIPE_SECRET_KEY) {
  console.warn(
    "STRIPE_SECRET_KEY is not set. Stripe server-side functionality will not work."
  );
}

if (!STRIPE_PUBLISHABLE_KEY) {
  console.warn(
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not set. Stripe client-side functionality will not work."
  );
}

// Server-side Stripe instance
export const stripe = STRIPE_SECRET_KEY
  ? new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: "2025-05-28.basil",
    })
  : null;

// Client-side Stripe instance
export const getStripe = async () => {
  if (typeof window !== "undefined" && STRIPE_PUBLISHABLE_KEY) {
    try {
      const { loadStripe } = await import("@stripe/stripe-js");
      return loadStripe(STRIPE_PUBLISHABLE_KEY);
    } catch (error) {
      console.error("Failed to load Stripe:", error);
      return null;
    }
  }
  return null;
};
