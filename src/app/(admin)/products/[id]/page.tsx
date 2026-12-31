import { Suspense } from "react";

import Link from "next/link";

import { notFound } from "next/navigation";

import { z } from "zod";

import { ArrowLeft } from "lucide-react";

import { requireRole } from "@/features/auth";

import {
  getProductById,
  getProductMovements,
  ProductDetailsCard,
  ProductBatches,
  ProductMovements,
} from "@/features/products";

import ProductDetailsLoading from "./loading";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function ProductContent({ params }: Props) {
  await requireRole("ADMIN");

  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const product = await getProductById(id);

  const movements = await getProductMovements(id);

  return (
    <div className="mx-auto max-w-270 space-y-6">
      {/* Назад */}

      <Link
        href="/products"
        className="group inline-flex items-center gap-2 font-semibold text-muted transition hover:text-primary"
      >
        <ArrowLeft
          size={20}
          className="transition-transform group-hover:-translate-x-1"
        />
        Товары
      </Link>

      {/* Информация о товаре */}

      <ProductDetailsCard product={product} />

      {/* Партии */}

      <ProductBatches batches={product.batches} />

      {/* История */}

      <ProductMovements
        key={`${product.id}-${movements.items[0]?.id ?? "empty"}`}
        productId={product.id}
        initialData={movements}
      />
    </div>
  );
}

export default function ProductDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductDetailsLoading />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
