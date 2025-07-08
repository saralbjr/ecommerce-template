"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { useState } from "react";
import { appToast } from "@/lib/toast-config";
import { Tooltip } from "@/components/ui/tooltip";
import { useWishlist } from "@/components/providers/wishlist-provider";

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    description: string;
    stock: number;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isInWishlist } = useWishlist();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    try {
      await addToCart(product._id, 1, product);
    } catch (err) {
      appToast.error("Failed to add item to cart. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="h-full overflow-hidden group transition-all hover:shadow-md">
      <div className="aspect-square relative overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className={
            `object-cover transition-transform group-hover:scale-105` +
            (product.stock === 0 ? " grayscale brightness-90" : "")
          }
        />
        <div className="absolute top-2 left-2 z-20">
          <Badge variant="secondary" className="capitalize">
            {product.category}
          </Badge>
        </div>
        <div className="absolute top-2 right-2 z-20 flex flex-col items-end gap-2">
          {product.stock === 0 && (
            <Badge
              className="bg-red-600 text-white font-semibold"
              variant="destructive"
            >
              Out of Stock
            </Badge>
          )}
          <Tooltip
            label={
              product.stock === 0
                ? "Out of Stock"
                : isInWishlist(product._id)
                ? "Remove from Wishlist"
                : "Add to Wishlist"
            }
          >
            <WishlistButton
              productId={product._id}
              product={product}
              size="sm"
              variant="ghost"
              className="bg-white/90 hover:bg-white text-gray-600 hover:text-red-500"
            />
          </Tooltip>
        </div>
        {product.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            <div className="bg-white/80 border border-red-200 rounded-lg px-4 py-2 shadow-md">
              <span className="text-red-700 text-base font-semibold">
                Out of Stock
              </span>
            </div>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-medium text-lg line-clamp-1" title={product.name}>
          {product.name}
        </h3>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <div className="flex justify-between items-center w-full">
          <p className="text-xl font-bold text-primary">
            Rs.{product.price.toFixed(2)}
          </p>
          <div className="flex gap-2">
            {product.stock === 0 ? (
              <Button
                size="sm"
                disabled
                className="flex items-center gap-1 bg-gray-300 text-gray-500 cursor-not-allowed border-none"
              >
                <ShoppingCart className="h-4 w-4" />
                Out of Stock
              </Button>
            ) : (
              <Tooltip label="Add to Cart">
                <Button
                  size="sm"
                  onClick={handleAddToCart}
                  disabled={loading}
                  className="flex items-center gap-1 hover:bg-green-600 transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {loading ? "Adding..." : "Add"}
                </Button>
              </Tooltip>
            )}
            {/* Only show View button if in stock */}
            {product.stock > 0 && (
              <Tooltip label="View Product">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/products/${product._id}`}>View</Link>
                </Button>
              </Tooltip>
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
