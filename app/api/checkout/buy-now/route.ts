import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const { productId, quantity } = await request.json();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const qty = Math.max(1, Number(quantity || 1));
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.published) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const order = await prisma.order.create({
      data: {
        userId: session.user.id,
        total: product.price * qty,
        items: {
          create: [
            {
              productId: product.id,
              quantity: qty,
              price: product.price,
            },
          ],
        },
      },
    });

    const checkoutSession = await stripe.checkout.sessions.create({
      ui_mode: "embedded",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: product.name,
              description: product.description || undefined,
              images: product.image ? [product.image] : undefined,
            },
            unit_amount: Math.round(product.price),
          },
          quantity: qty,
        },
      ],
      mode: "payment",
      return_url: `${request.nextUrl.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      customer_email: session.user.email || undefined,
      metadata: {
        productId: product.id,
        quantity: String(qty),
        userId: session.user.id,
        orderId: order.id,
      },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: checkoutSession.id },
    });

    return NextResponse.json({ sessionId: checkoutSession.id });
  } catch (error) {
    console.error("Buy now checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
