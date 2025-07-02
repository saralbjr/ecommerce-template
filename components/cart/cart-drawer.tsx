"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { appToast } from "@/lib/toast-config";
import Image from "next/image";
import Link from "next/link";
import { Tooltip } from "@/components/ui/tooltip";

export function CartModal() {
  const [open, setOpen] = useState(false);
  const {
    cart,
    loading,
    updateCartItem,
    removeFromCart,
    getCartItemCount,
    getCartTotal,
  } = useCart();

  const handleQuantityChange = async (
    productId: string,
    newQuantity: number,
    productName: string
  ) => {
    if (newQuantity >= 1) {
      try {
        await updateCartItem(productId, newQuantity);
        appToast.quantityUpdated(productName, newQuantity);
      } catch (error) {
        appToast.error("Failed to update quantity");
      }
    }
  };

  const handleRemoveItem = async (productId: string, productName: string) => {
    try {
      await removeFromCart(productId);
      appToast.removeFromCart(productName);
    } catch (error) {
      appToast.error("Failed to remove item from cart");
    }
  };

  const cartItemCount = getCartItemCount();
  const cartTotal = getCartTotal();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip label="Open Cart">
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative group transition-all duration-300 hover:scale-110"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="h-5 w-5 transition-all duration-300 group-hover:fill-green-500 group-hover:text-green-500" />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 h-5 w-5 bg-green-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                {cartItemCount}
              </span>
            )}
          </Button>
        </DialogTrigger>
      </Tooltip>
      <DialogContent className="max-w-lg w-full">
        <DialogHeader>
          <DialogTitle>Shopping Cart</DialogTitle>
          <DialogDescription>
            {cartItemCount === 0
              ? "Your cart is empty"
              : `${cartItemCount} item${
                  cartItemCount !== 1 ? "s" : ""
                } in your cart`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 max-h-[50vh] overflow-y-auto">
          {cart?.items && cart.items.length > 0 ? (
            cart.items
              .filter((item) => item.product)
              .map((item) => (
                <div
                  key={item.product._id}
                  className="flex items-center gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted">
                    <Image
                      src={item.product.image || "/placeholder.png"}
                      alt={item.product.name || "Product"}
                      fill
                      className="object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.png";
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium truncate">
                      {item.product.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Rs.{item.price.toFixed(2)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleQuantityChange(
                            item.product._id,
                            item.quantity - 1,
                            item.product.name
                          )
                        }
                        disabled={item.quantity <= 1 || loading}
                        className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm min-w-[2rem] text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleQuantityChange(
                            item.product._id,
                            item.quantity + 1,
                            item.product.name
                          )
                        }
                        disabled={loading}
                        className="h-6 w-6 p-0 hover:bg-green-50 hover:text-green-600"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-sm font-medium">
                      Rs.{(item.price * item.quantity).toFixed(2)}
                    </p>
                    <Tooltip label="Remove from Cart">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleRemoveItem(item.product._id, item.product.name)
                        }
                        disabled={loading}
                        className="h-6 w-6 p-0 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </Tooltip>
                  </div>
                </div>
              ))
          ) : (
            <div className="text-center py-8">
              <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Your cart is empty</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setOpen(false)}
                asChild
              >
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          )}
        </div>
        {cart?.items && cart.items.length > 0 && (
          <DialogFooter>
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-medium">Total:</span>
              <span className="text-lg font-bold">
                Rs.{cartTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setOpen(false)}
                asChild
              >
                <Link href="/products">Continue Shopping</Link>
              </Button>
              <Button className="flex-1" asChild>
                <Link href="/checkout" onClick={() => setOpen(false)}>
                  Checkout
                </Link>
              </Button>
            </div>
          </DialogFooter>
        )}
        <DialogClose asChild>
          <Button variant="ghost" className="absolute top-2 right-2" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
