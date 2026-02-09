"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { toast } from "sonner";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ""
);

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      // Redirect to cart if no session
      router.push("/cart");
      return;
    }

    // Fetch the client secret for the checkout session
    const fetchClientSecret = async () => {
      try {
        const response = await fetch(`/api/checkout?session_id=${sessionId}`);
        if (response.ok) {
          const data = await response.json();
          setClientSecret(data.clientSecret);
        } else {
          toast.error("Failed to load checkout session");
          router.push("/cart");
        }
      } catch (error) {
        console.error("Error fetching client secret:", error);
        toast.error("An error occurred");
        router.push("/cart");
      } finally {
        setLoading(false);
      }
    };

    fetchClientSecret();
  }, [sessionId, router]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <Card className="p-12 text-center">
        <p className="text-lg text-muted-foreground mb-4">
          Failed to load checkout session
        </p>
        <Link href="/cart">
          <Button>Back to Cart</Button>
        </Link>
      </Card>
    );
  }

  return (
    <EmbeddedCheckoutProvider
      stripe={stripePromise}
      options={{
        clientSecret,
      }}
    >
      <EmbeddedCheckout />
    </EmbeddedCheckoutProvider>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-2xl py-8">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>
        <CheckoutContent />
      </div>
    </div>
  );
}
