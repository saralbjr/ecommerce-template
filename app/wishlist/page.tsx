"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Trash2, Eye, ArrowLeft } from "lucide-react";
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

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, clearWishlist, isLoading } =
    useWishlist();
  const { addToCart } = useCart();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [itemToRemove, setItemToRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    const userJson = localStorage.getItem("user");
    if (userJson) {
      try {
        setUser(JSON.parse(userJson));
      } catch (error) {
        console.error("Failed to parse user data", error);
        router.push("/login");
      }
    } else {
      router.push("/login");
    }
  }, [router]);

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Tooltip label="Go Back">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
                className="hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Tooltip>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Heart className="h-8 w-8 text-red-500" />
                My Wishlist
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {itemCount} {itemCount === 1 ? "item" : "items"} in your
                wishlist
              </p>
            </div>
          </div>

          {itemCount > 0 && (
            <div className="flex justify-between items-center">
              <Badge variant="secondary" className="text-sm">
                Total Items: {itemCount}
              </Badge>
              <Tooltip label="Clear Wishlist">
                <Button
                  variant="outline"
                  onClick={() => setShowClearModal(true)}
                  className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear All
                </Button>
              </Tooltip>
            </div>
          )}
        </div>

        {/* Content */}
        {itemCount === 0 ? (
          <div className="flex items-center justify-center py-24">
            <Card className="max-w-md w-full text-center py-12">
              <CardContent>
                <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  Your wishlist is empty
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                  Start adding products you love to your wishlist!
                </p>
                <Button asChild className="w-full">
                  <Link href="/products">Browse Products</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {wishlist?.items?.map((item) => (
                <Card
                  key={item._id}
                  className="group hover:shadow-lg transition-all duration-300"
                >
                  <CardHeader className="pb-3">
                    <div className="relative">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={400}
                        height={300}
                        className="w-full h-48 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                      />
                      {item.product.stock === 0 && (
                        <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                          <Badge variant="destructive">Out of Stock</Badge>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          openRemoveModal(item.product._id, item.product.name)
                        }
                        className="absolute top-2 right-2 h-8 w-8 bg-white/90 hover:bg-white text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg mb-1 line-clamp-2">
                          {item.product.name}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          {item.product.category}
                        </Badge>
                      </div>

                      <p className="text-2xl font-bold text-primary">
                        Rs.{item.product.price.toFixed(2)}
                      </p>

                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                        {item.product.description}
                      </p>

                      <p className="text-xs text-gray-400">
                        Added {new Date(item.addedAt).toLocaleDateString()}
                      </p>

                      <div className="flex gap-2 pt-2">
                        <Tooltip label="View Product">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                            className="flex-1"
                          >
                            <Link href={`/products/${item.product._id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Link>
                          </Button>
                        </Tooltip>
                        <Tooltip label="Add to Cart">
                          <Button
                            size="sm"
                            onClick={() =>
                              handleAddToCart(
                                item.product._id,
                                item.product.name
                              )
                            }
                            disabled={item.product.stock === 0}
                            className="flex-1 hover:bg-green-600 transition-colors"
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Add to Cart
                          </Button>
                        </Tooltip>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="text-center pb-8">
              <Tooltip label="Continue Shopping">
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                >
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </Tooltip>
            </div>
          </>
        )}
      </div>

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
