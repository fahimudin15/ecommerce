import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProductActions } from "./product-actions";
import { Badge } from "@/components/ui/badge";

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
  });

  if (!product || !product.published) {
    notFound();
  }

  const formattedPrice = (product.price / 100).toFixed(2);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="relative w-full aspect-square bg-muted rounded-xl overflow-hidden">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No image
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold">{product.name}</h1>
              {product.category && (
                <Badge variant="secondary">{product.category}</Badge>
              )}
            </div>

            <p className="text-2xl font-bold">${formattedPrice}</p>

            {product.description && (
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            )}

            {product.stock !== null && (
              <p className="text-sm text-muted-foreground">
                {product.stock > 0
                  ? `${product.stock} in stock`
                  : "Out of stock"}
              </p>
            )}

            <ProductActions productId={product.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
