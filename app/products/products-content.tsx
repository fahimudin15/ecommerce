"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
}

interface ProductsData {
  products: Product[];
  total: number;
  pages: number;
  currentPage: number;
}

function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} {...product} />
      ))}
    </div>
  );
}

function PaginationButtons({
  page,
  pages,
  category,
}: {
  page: number;
  pages: number;
  category: string | null;
}) {
  const getUrl = (newPage: number) =>
    `/products?page=${newPage}${category ? `&category=${category}` : ""}`;

  return (
    <div className="flex justify-center gap-2 mt-12">
      {page > 1 && (
        <Link
          href={getUrl(page - 1)}
          className="px-4 py-2 border rounded-md hover:bg-accent"
        >
          Previous
        </Link>
      )}
      {Array.from({ length: Math.min(pages, 5) }).map((_, i) => {
        const pageNum = Math.max(1, page - 2) + i;
        if (pageNum > pages) return null;
        return (
          <Link
            key={pageNum}
            href={getUrl(pageNum)}
            className={`px-4 py-2 rounded-md ${
              page === pageNum
                ? "bg-primary text-primary-foreground"
                : "border hover:bg-accent"
            }`}
          >
            {pageNum}
          </Link>
        );
      })}
      {page < pages && (
        <Link
          href={getUrl(page + 1)}
          className="px-4 py-2 border rounded-md hover:bg-accent"
        >
          Next
        </Link>
      )}
    </div>
  );
}

export function ProductsContent() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<ProductsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const page = parseInt(searchParams.get("page") || "1");
  const category = searchParams.get("category");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        if (category) params.set("category", category);

        const response = await fetch(`/api/products?${params}`);

        if (!response.ok) throw new Error("Failed to fetch products");

        const result: ProductsData = await response.json();
        setData(result);
      } catch (err) {
        console.error("[v0] Error fetching products:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, category]);

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading products...</p>
      </div>
    );
  }

  if (data.products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No products found</p>
      </div>
    );
  }

  return (
    <>
      <ProductGrid products={data.products} />
      {data.pages > 1 && (
        <PaginationButtons page={page} pages={data.pages} category={category} />
      )}
    </>
  );
}
