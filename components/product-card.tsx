"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
}

export function ProductCard({ id, name, price, image, description }: ProductCardProps) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [ordering, setOrdering] = useState(false);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });

      if (response.ok) {
        toast.success("Added to cart");
      } else if (response.status === 401) {
        toast.error("Please sign in to add to cart");
        router.push("/auth/signin");
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to add to cart");
      }
    } catch (error) {
      console.error("[v0] Add to cart error:", error);
      toast.error("An error occurred");
    } finally {
      setAdding(false);
    }
  };

  const handleOrderNow = async () => {
    setOrdering(true);
    try {
      const response = await fetch("/api/checkout/buy-now", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });

      if (response.ok) {
        const { sessionId } = await response.json();
        router.push(`/checkout?session_id=${sessionId}`);
      } else if (response.status === 401) {
        toast.error("Please sign in to order");
        router.push("/auth/signin");
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to start checkout");
      }
    } catch (error) {
      console.error("[v0] Order now error:", error);
      toast.error("An error occurred");
    } finally {
      setOrdering(false);
    }
  };

  const formattedPrice = (price / 100).toFixed(2);

  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
      <Link href={`/products/${id}`} className="relative h-48 bg-muted overflow-hidden">
        {image ? (
          <Image
            src={image || "/placeholder.svg"}
            alt={name}
            fill
            className="object-cover hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
      </Link>
      <div className="flex-1 flex flex-col p-4">
        <Link href={`/products/${id}`} className="hover:text-primary transition-colors">
          <h3 className="font-semibold text-sm line-clamp-2">{name}</h3>
        </Link>
        {description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
            {description}
          </p>
        )}
        <div className="flex items-center justify-between mt-auto pt-4">
          <span className="text-lg font-bold">${formattedPrice}</span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleOrderNow}
              disabled={ordering}
            >
              {ordering ? "Ordering..." : "Order Now"}
            </Button>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={adding}
              className="gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              {adding ? "..." : "Add"}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
