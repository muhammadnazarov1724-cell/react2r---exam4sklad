import { Suspense } from "react";

import { requireRole } from "@/features/auth";

import { getProducts, ProductsList } from "@/features/products";

import ProductsLoading from "./loading";

type Props = {
  searchParams: Promise<{
    search?: string;
  }>;
};

async function ProductsContent({ searchParams }: Props) {
  await requireRole("ADMIN");

  const params = await searchParams;

  const search =
    typeof params.search === "string" ? params.search.trim().slice(0, 100) : "";

  const data = await getProducts(search);

  return <ProductsList key={search} initialData={data} search={search} />;
}

export default function ProductsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
