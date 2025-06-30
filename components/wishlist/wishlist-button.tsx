"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { useWishlist } from "@/components/providers/wishlist-provider";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  className?: string;
  size?: "sm" | "default" | "lg";
  variant?: "ghost" | "outline" | "default";
  showText?: boolean;
}

export function WishlistButton({
  productId,
  className,
  size = "default",
  variant = "ghost",
  showText = false,
}: WishlistButtonProps) {
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [isLoading, setIsLoading] = useState(false);

  const inWishlist = isInWishlist(productId);

  const handleToggleWishlist = async () => {
    setIsLoading(true);
    try {
      if (inWishlist) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(productId);
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = {
    sm: "h-8 w-8",
    default: "h-10 w-10",
    lg: "h-12 w-12",
  };

  const iconSizes = {
    sm: "h-4 w-4",
    default: "h-5 w-5",
    lg: "h-6 w-6",
  };

  if (showText) {
    return (
      <Button
        variant={variant}
        size={size}
        onClick={handleToggleWishlist}
        disabled={isLoading}
        className={cn(
          "transition-all duration-300 hover:scale-105",
          inWishlist
            ? "text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
            : "hover:text-red-500",
          className
        )}
      >
        <Heart
          className={cn(
            iconSizes[size],
            "mr-2 transition-all duration-300",
            inWishlist && "fill-red-500"
          )}
        />
        {isLoading ? "..." : inWishlist ? "Remove" : "Add to Wishlist"}
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      size="icon"
      onClick={handleToggleWishlist}
      disabled={isLoading}
      className={cn(
        sizeClasses[size],
        "transition-all duration-300 hover:scale-110 group",
        inWishlist
          ? "text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          : "hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950",
        className
      )}
      aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart
        className={cn(
          iconSizes[size],
          "transition-all duration-300",
          inWishlist && "fill-red-500"
        )}
      />
    </Button>
  );
}
