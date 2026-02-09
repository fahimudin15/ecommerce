import React from "react"
import { Suspense } from "react";

function CheckoutLoading() {
  return null;
}

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      {children}
    </Suspense>
  );
}
