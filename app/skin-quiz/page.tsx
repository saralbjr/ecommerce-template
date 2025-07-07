"use client";

import { useEffect, useState, useRef } from "react";
import { STATIC_SKIN_TAGS } from "@/lib/staticTags";
import { ProductCard } from "@/components/products/product-card";
import { Skeleton } from "@/components/ui/skeleton";

interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  stock: number;
  tags: string[];
}

export default function ProductFinderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const firstLoad = useRef(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/products?limit=1000")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  // Show skeleton only when tags change (not on initial mount)
  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    if (selectedTags.length === 0) return;
    setLoading(true);
    const timeout = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timeout);
  }, [selectedTags]);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Rank products by number of matching tags
  const recommendedProducts = products
    .map((product) => ({
      ...product,
      matchCount: (product.tags || []).filter((tag: string) =>
        selectedTags.includes(tag)
      ).length,
    }))
    .filter((p) => p.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Glow Guide</h1>
          <p className="text-lg text-muted-foreground">
            Select your skin concerns to get personalized product
            recommendations.
          </p>
        </div>
        <div className="mb-8 flex flex-wrap gap-3 justify-center">
          {STATIC_SKIN_TAGS.map((tag) => (
            <button
              key={tag}
              className={`px-4 py-2 rounded-full border transition-colors ${
                selectedTags.includes(tag)
                  ? "bg-gradient-to-r from-primary to-purple-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gradient-to-r hover:from-primary hover:to-purple-100 hover:text-white"
              }`}
              onClick={() => handleTagToggle(tag)}
              type="button"
            >
              {tag}
            </button>
          ))}
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-4">Recommended Products</h2>
          {selectedTags.length === 0 ? (
            <p className="text-gray-500">Select tags to see recommendations.</p>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="space-y-3">
                  <Skeleton className="aspect-square rounded-lg" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-9 w-full rounded-md" />
                </div>
              ))}
            </div>
          ) : recommendedProducts.length === 0 ? (
            <p className="text-gray-500">
              No products match your selected tags.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {recommendedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
