import { toast } from "sonner";

// Global toast configurations with consistent color scheme
export const globalToast = {
  // Green toast for adding/positive actions
  success: (title: string, description?: string) => {
    toast.success(title, {
      description,
      duration: 3000,
      className:
        "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg [&>div]:text-white [&>div>div]:text-white [&>div>div>div]:text-white [&>div>div>div>div]:text-white",
      style: {
        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        color: "white !important",
        border: "none",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.3)",
        backdropFilter: "blur(10px)",
      },
      icon: "✅",
    });
  },

  // Red toast for deleting/negative actions
  delete: (title: string, description?: string) => {
    toast.error(title, {
      description,
      duration: 3000,
      className:
        "bg-gradient-to-r from-red-500 to-pink-600 text-white border-0 shadow-lg [&>div]:text-white [&>div>div]:text-white [&>div>div>div]:text-white [&>div>div>div>div]:text-white",
      style: {
        background: "linear-gradient(135deg, #ef4444 0%, #ec4899 100%)",
        color: "white !important",
        border: "none",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(239, 68, 68, 0.3)",
        backdropFilter: "blur(10px)",
      },
      icon: "🗑️",
    });
  },

  // Error toast for general errors
  error: (title: string, description?: string) => {
    toast.error(title, {
      description,
      duration: 4000,
      className:
        "bg-gradient-to-r from-red-500 to-pink-600 text-white border-0 shadow-lg [&>div]:text-white [&>div>div]:text-white [&>div>div>div]:text-white [&>div>div>div>div]:text-white",
      style: {
        background: "linear-gradient(135deg, #ef4444 0%, #ec4899 100%)",
        color: "white !important",
        border: "none",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(239, 68, 68, 0.3)",
        backdropFilter: "blur(10px)",
      },
      icon: "⚠️",
    });
  },

  // Info toast for general information
  info: (title: string, description?: string) => {
    toast.info(title, {
      description,
      duration: 3000,
      className:
        "bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0 shadow-lg [&>div]:text-white [&>div>div]:text-white [&>div>div>div]:text-white [&>div>div>div>div]:text-white",
      style: {
        background: "linear-gradient(135deg, #3b82f6 0%, #4f46e5 100%)",
        color: "white !important",
        border: "none",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.3)",
        backdropFilter: "blur(10px)",
      },
      icon: "ℹ️",
    });
  },

  // Warning toast for warnings
  warning: (title: string, description?: string) => {
    toast.warning(title, {
      description,
      duration: 4000,
      className:
        "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 shadow-lg [&>div]:text-white [&>div>div]:text-white [&>div>div>div]:text-white [&>div>div>div>div]:text-white",
      style: {
        background: "linear-gradient(135deg, #eab308 0%, #f97316 100%)",
        color: "white !important",
        border: "none",
        borderRadius: "12px",
        boxShadow: "0 10px 25px -5px rgba(234, 179, 8, 0.3)",
        backdropFilter: "blur(10px)",
      },
      icon: "⚠️",
    });
  },
};

// Specific toast functions for common actions
export const appToast = {
  // Adding items (green)
  addToCart: (productName: string) => {
    globalToast.success(
      "Added to Cart!",
      `${productName} has been added to your shopping cart`
    );
  },

  addToWishlist: (productName: string) => {
    globalToast.success(
      "Added to Wishlist!",
      `${productName} has been added to your wishlist`
    );
  },

  itemCreated: (itemName: string) => {
    globalToast.success(
      "Created Successfully!",
      `${itemName} has been created successfully`
    );
  },

  itemUpdated: (itemName: string) => {
    globalToast.success(
      "Updated Successfully!",
      `${itemName} has been updated successfully`
    );
  },

  itemSaved: (itemName: string) => {
    globalToast.success(
      "Saved Successfully!",
      `${itemName} has been saved successfully`
    );
  },

  // Deleting items (red)
  removeFromCart: (productName: string) => {
    globalToast.delete(
      "Removed from Cart",
      `${productName} has been removed from your cart`
    );
  },

  removeFromWishlist: (productName: string) => {
    globalToast.delete(
      "Removed from Wishlist",
      `${productName} has been removed from your wishlist`
    );
  },

  itemDeleted: (itemName: string) => {
    globalToast.delete(
      "Deleted Successfully",
      `${itemName} has been deleted successfully`
    );
  },

  itemRemoved: (itemName: string) => {
    globalToast.delete(
      "Removed Successfully",
      `${itemName} has been removed successfully`
    );
  },

  // Quantity updates (blue info)
  quantityUpdated: (productName: string, quantity: number) => {
    globalToast.info(
      "Quantity Updated",
      `${productName} quantity updated to ${quantity}`
    );
  },

  // Clear actions (red)
  wishlistCleared: () => {
    globalToast.delete(
      "Wishlist Cleared",
      "Your wishlist has been cleared successfully"
    );
  },

  cartCleared: () => {
    globalToast.delete(
      "Cart Cleared",
      "Your cart has been cleared successfully"
    );
  },

  // Error handling
  error: (message: string) => {
    globalToast.error("Something went wrong", message);
  },

  networkError: () => {
    globalToast.error(
      "Network Error",
      "Please check your internet connection and try again"
    );
  },

  authError: () => {
    globalToast.error(
      "Authentication Error",
      "Please log in again to continue"
    );
  },

  // Success messages
  loginSuccess: () => {
    globalToast.success(
      "Welcome back!",
      "You have been logged in successfully"
    );
  },

  logoutSuccess: () => {
    globalToast.success("Logged out", "You have been logged out successfully");
  },

  registrationSuccess: () => {
    globalToast.success(
      "Account Created!",
      "Your account has been created successfully"
    );
  },

  orderPlaced: (orderNumber: string) => {
    globalToast.success(
      "Order Placed!",
      `Order #${orderNumber} has been placed successfully`
    );
  },

  orderCancelled: (orderNumber: string) => {
    globalToast.delete(
      "Order Cancelled",
      `Order #${orderNumber} has been cancelled`
    );
  },

  paymentSuccess: () => {
    globalToast.success(
      "Payment Successful!",
      "Your payment has been processed successfully"
    );
  },

  paymentFailed: () => {
    globalToast.error("Payment Failed", "Please try again or contact support");
  },
};

// Legacy premium toast (keeping for backward compatibility)
export const premiumToast = appToast;

// Custom toast styles for different actions
export const toastStyles = {
  success: {
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.3)",
    backdropFilter: "blur(10px)",
  },
  delete: {
    background: "linear-gradient(135deg, #ef4444 0%, #ec4899 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    boxShadow: "0 10px 25px -5px rgba(239, 68, 68, 0.3)",
    backdropFilter: "blur(10px)",
  },
  error: {
    background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    boxShadow: "0 10px 25px -5px rgba(239, 68, 68, 0.3)",
    backdropFilter: "blur(10px)",
  },
  warning: {
    background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    boxShadow: "0 10px 25px -5px rgba(245, 158, 11, 0.3)",
    backdropFilter: "blur(10px)",
  },
  info: {
    background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.3)",
    backdropFilter: "blur(10px)",
  },
};
