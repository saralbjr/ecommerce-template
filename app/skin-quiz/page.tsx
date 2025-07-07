"use client";

import { useEffect, useState } from "react";
import { STATIC_SKIN_TAGS } from "@/lib/staticTags";

interface Product {
  id: number;
  name: string;
  tags: string[];
}

// Placeholder fetch function for products (replace with real API call)
async function fetchProducts(): Promise<Product[]> {
  // Replace with: await fetch('/api/products').then(res => res.json())
  return [
    { id: 1, name: "HydraBoost Serum", tags: ["Dehydrated Skin", "Dull Skin"] },
    { id: 2, name: "Clear Pore Cleanser", tags: ["Acne", "Blackheads"] },
    {
      id: 3,
      name: "Brighten Up Cream",
      tags: ["Dark Spots", "Uneven Skin Tone"],
    },
    { id: 4, name: "Soothing Gel", tags: ["Redness", "Itchy Skin"] },
    { id: 5, name: "Anti-Age Serum", tags: ["Wrinkles", "Fine Lines"] },
  ];
}

export default function ProductFinderPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Rank products by number of matching tags
  const recommendedProducts = products
    .map((product) => ({
      ...product,
      matchCount: product.tags.filter((tag: string) =>
        selectedTags.includes(tag)
      ).length,
    }))
    .filter((p) => p.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Product Finder
          </h1>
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
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300"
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
          ) : recommendedProducts.length === 0 ? (
            <p className="text-gray-500">
              No products match your selected tags.
            </p>
          ) : (
            <ul className="space-y-4">
              {recommendedProducts.map((product) => (
                <li
                  key={product.id}
                  className="p-4 border rounded-lg flex justify-between items-center"
                >
                  <span className="font-medium">{product.name}</span>
                  <span className="text-sm text-gray-500">
                    {product.matchCount} match
                    {product.matchCount > 1 ? "es" : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
