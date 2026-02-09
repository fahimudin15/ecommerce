"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";

export function ProductActions({ productId }: { productId: string }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [ordering, setOrdering] = useState(false);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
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
        body: JSON.stringify({ productId, quantity: 1 }),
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

  return (
    <div className="flex items-center gap-3">
      <Button onClick={handleOrderNow} disabled={ordering}>
        {ordering ? "Ordering..." : "Order Now"}
      </Button>
      <Button
        variant="outline"
        onClick={handleAddToCart}
        disabled={adding}
        className="gap-2"
      >
        <ShoppingCart className="w-4 h-4" />
        {adding ? "Adding..." : "Add to Cart"}
      </Button>
    </div>
  );
}
