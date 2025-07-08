"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

const heroImages = [
  // Sunscreen
  "https://cdn.dermamade.com/wp-content/uploads/2022/12/What-order-to-use-skincare-products-in.jpeg?w=600&",
  // Face serum
  "https://cloud-fc.mmldigital.com/1160/12163009/adbshealth-turmeric-skincare-set-e1657614608128.jpeg?w=600&",
  // Moisturizer
  "https://kao-h.assetsadobe3.com/is/image/content/dam/sites/kaousa/www-curel-com/redesign-2024/curelassets/products/uk/moisture-repair-eye-cream/117104_CUR_JP_Website_Asset_Resize_PDP_Overarching_FINAL_UK_Range_Desktop.jpg?w=600&",
  // Face wash
  "https://thesybarite.co/img_cache/containers/assets/magazine/kbeauty.jpeg/b45952552e6848cc242a19756206819d.jpeg?w=600&",
  // Toner
  "https://hips.hearstapps.com/hmg-prod/images/malin-66836e35235a2.jpeg?w=600&",
  // Sheet mask
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSqVg_jSj4Hpp_mfNa-T4zTwDLYxFLMnguuw&s?w=600&",
  // Eye cream
  "https://n.nordstrommedia.com/id/036d3e4f-e83e-45d6-a4c0-89e4baced71c.jpeg?w=600&",
  // Lip balm
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRHPOng0QAwcII8ZZh6kAIeB5DsZF7340kxw&s?w=600&",
  // Cleanser
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHlQSZtkaJQRX2k2BGxHhDOIPl09uUUO1_ew&s?w=600&",
  // Face oil
  "https://i.pinimg.com/564x/44/74/b0/4474b03fefae6b1b5145378b5435f06e.jpg?w=600&",
];

export function HeroCarousel() {
  return (
    <section className="relative">
      <Carousel opts={{ loop: true }} plugins={[Autoplay({ delay: 10000 })]}>
        <CarouselContent>
          {heroImages.map((img, idx) => (
            <CarouselItem key={idx}>
              <div className="relative h-[60vh] w-full">
                <Image
                  src={img}
                  alt={`Skin Care Product ${idx + 1}`}
                  fill
                  className="object-cover"
                  priority={idx === 0}
                  sizes="(max-width: 768px) 100vw, 80vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
                <div className="absolute inset-0 flex items-center z-10">
                  <div className="container mx-auto px-4">
                    <div className="max-w-2xl">
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                        Discover Quality{" "}
                        <span className="text-blue-400">Products</span> for Your
                        Lifestyle
                      </h1>
                      <p className="text-lg md:text-xl text-white/80 mb-8">
                        Shop our curated selection of premium products. Find
                        everything you need with secure checkout and fast
                        delivery.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <Button size="lg" asChild>
                          <Link href="/products">
                            <ShoppingBag className="mr-2 h-5 w-5" />
                            Shop Now
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-20" />
        <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-20" />
      </Carousel>
    </section>
  );
}
