"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useState } from "react";
import { toast } from "sonner";

interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    price: number;
    image: string;
    category: string;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    try {
      await addToCart(product._id, 1);
      toast.success("Added to cart!", {
        description: `${product.name} has been added to your cart`,
        style: { background: "#22c55e", color: "white" },
        className: "border-green-600",
      });
    } catch (err) {
      toast.error("Failed to add to cart", {
        description: "Please try again.",
        style: { background: "#ef4444", color: "white" },
        className: "border-red-600",
      });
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
          className="object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute top-2 left-2">
          <Badge variant="secondary" className="capitalize">
            {product.category}
          </Badge>
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-medium text-lg line-clamp-1" title={product.name}>
          {product.name}
        </h3>
        <p className="text-primary font-semibold mt-1">
          Rs.{product.price.toFixed(2)}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <div className="flex justify-between items-center w-full">
          <p className="text-xl font-bold text-primary">
            Rs.{product.price.toFixed(2)}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={loading}
              className="flex items-center gap-1"
            >
              <ShoppingCart className="h-4 w-4" />
              {loading ? "Adding..." : "Add"}
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href={`/products/${product._id}`}>View</Link>
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
