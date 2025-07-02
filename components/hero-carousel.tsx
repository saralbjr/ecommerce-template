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
  "https://images.pexels.com/photos/461213/pexels-photo-461213.jpeg?w=600&auto=compress",
  // Face serum
  "https://images.pexels.com/photos/5938601/pexels-photo-5938601.jpeg?w=600&auto=compress",
  // Moisturizer
  "https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?w=600&auto=compress",
  // Face wash
  "https://images.pexels.com/photos/853427/pexels-photo-853427.jpeg?w=600&auto=compress",
  // Toner
  "https://images.pexels.com/photos/1819347/pexels-photo-1819347.jpeg?w=600&auto=compress",
  // Sheet mask
  "https://images.pexels.com/photos/1667071/pexels-photo-1667071.jpeg?w=600&auto=compress",
  // Eye cream
  "https://images.pexels.com/photos/3738342/pexels-photo-3738342.jpeg?w=600&auto=compress",
  // Lip balm
  "https://images.pexels.com/photos/4153142/pexels-photo-4153142.jpeg?w=600&auto=compress",
  // Cleanser
  "https://images.pexels.com/photos/3738341/pexels-photo-3738341.jpeg?w=600&auto=compress",
  // Face oil
  "https://images.pexels.com/photos/3373747/pexels-photo-3373747.jpeg?w=600&auto=compress",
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
