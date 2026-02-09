"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      router.push("/");
    }
  }, [sessionId, router]);

  return (
    <div className="min-h-screen bg-background p-4 flex items-center justify-center">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 p-4 rounded-full">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
        <p className="text-muted-foreground mb-6">
          Thank you for your purchase. Your order has been placed successfully.
        </p>
        <div className="bg-muted p-4 rounded-lg mb-6 text-left">
          <p className="text-sm font-medium mb-2">Session ID:</p>
          <p className="text-xs text-muted-foreground break-all font-mono">
            {sessionId}
          </p>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          You will receive a confirmation email shortly with your order details and shipping information.
        </p>
        <div className="space-y-3">
          <Link href="/dashboard" className="block">
            <Button className="w-full">View Order</Button>
          </Link>
          <Link href="/products" className="block">
            <Button variant="outline" className="w-full bg-transparent">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
