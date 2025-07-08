"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Heart, ShoppingCart, Trash2, Eye } from "lucide-react";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { useCart } from "@/components/providers/cart-provider";
import {
  ClearWishlistModal,
  RemoveItemModal,
} from "@/components/ui/confirmation-modal";
import { appToast } from "@/lib/toast-config";
import Image from "next/image";
import Link from "next/link";
import { Tooltip } from "@/components/ui/tooltip";

export function WishlistModal() {
  const { wishlist, removeFromWishlist, clearWishlist, isLoading } =
    useWishlist();
  const { addToCart } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleAddToCart = async (productId: string, productName: string) => {
    try {
      await addToCart(productId, 1);
      appToast.addToCart(productName);
    } catch (error) {
      appToast.error("Failed to add item to cart");
    }
  };

  const handleRemoveFromWishlist = async (productId: string) => {
    await removeFromWishlist(productId);
  };

  const handleClearWishlist = async () => {
    await clearWishlist();
    appToast.wishlistCleared();
  };

  const openRemoveModal = (productId: string, productName: string) => {
    setItemToRemove({ id: productId, name: productName });
    setShowRemoveModal(true);
  };

  const confirmRemoveItem = async () => {
    if (itemToRemove) {
      await handleRemoveFromWishlist(itemToRemove.id);
      appToast.removeFromWishlist(itemToRemove.name);
      setItemToRemove(null);
    }
  };

  const itemCount = wishlist?.items?.length || 0;

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <Tooltip label="Open Wishlist">
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative group transition-all duration-300 hover:scale-110"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5 transition-all duration-300 group-hover:fill-red-500 group-hover:text-red-500" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                  {itemCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
        </Tooltip>

        <SheetContent
          side="right"
          className="w-full sm:max-w-md flex flex-col h-full"
        >
          <SheetHeader className="pb-4 border-b flex-shrink-0">
            <SheetTitle className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-red-500" />
              My Wishlist
              {itemCount > 0 && (
                <span className="ml-2 bg-red-100 text-red-600 px-2 py-1 rounded-full text-sm font-medium">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              )}
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto min-h-0 py-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : itemCount === 0 ? (
              <div className="text-center py-8">
                <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Your wishlist is empty
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Start adding products you love to your wishlist!
                </p>
                <Button asChild onClick={() => setIsOpen(false)}>
                  <Link href="/products">Browse Products</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {wishlist?.items?.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="relative flex-shrink-0">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={80}
                        height={80}
                        className="rounded-md object-cover"
                      />
                      {item.product.stock === 0 && (
                        <div className="absolute inset-0 bg-black/50 rounded-md flex items-center justify-center">
                          <span className="text-white text-xs font-medium">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                        {item.product.category}
                      </p>
                      <p className="text-lg font-semibold text-primary">
                        Rs.{item.product.price.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Added {new Date(item.addedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Tooltip label="Remove from Wishlist">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            openRemoveModal(item.product._id, item.product.name)
                          }
                          className="h-8 w-8 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </Tooltip>

                      <Tooltip label="View Product">
                        <Button
                          variant="ghost"
                          size="icon"
                          asChild
                          className={`h-8 w-8 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950${
                            item.product.stock === 0
                              ? " opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                          aria-label="View product"
                          disabled={item.product.stock === 0}
                        >
                          <Link
                            href={`/products/${item.product._id}`}
                            tabIndex={item.product.stock === 0 ? -1 : 0}
                            aria-disabled={item.product.stock === 0}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      </Tooltip>

                      <Tooltip label="Add to Cart">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            handleAddToCart(item.product._id, item.product.name)
                          }
                          disabled={item.product.stock === 0}
                          className={`h-8 w-8 text-green-500 hover:bg-green-50 dark:hover:bg-green-950${
                            item.product.stock === 0
                              ? " opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                          aria-label="Add to cart"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </Tooltip>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {itemCount > 0 && (
            <div className="border-t pt-4 space-y-3 flex-shrink-0">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Total Items: {itemCount}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowClearModal(true)}
                  className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
              </div>
              <Button
                asChild
                className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                onClick={() => setIsOpen(false)}
              >
                <Link href="/products">Continue Shopping</Link>
              </Button>
              <Button
                variant="outline"
                asChild
                className="w-full"
                onClick={() => setIsOpen(false)}
              >
                <Link href="/wishlist">View Full Wishlist</Link>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Confirmation Modals */}
      <ClearWishlistModal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirm={handleClearWishlist}
      />

      <RemoveItemModal
        isOpen={showRemoveModal}
        onClose={() => {
          setShowRemoveModal(false);
          setItemToRemove(null);
        }}
        onConfirm={confirmRemoveItem}
        itemName={itemToRemove?.name}
      />
    </>
  );
}
