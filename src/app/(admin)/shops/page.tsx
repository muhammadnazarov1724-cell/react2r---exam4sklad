import { Suspense } from "react";

import { requireRole } from "@/features/auth";

import {
  getShops,
  ShopsList,
} from "@/features/shops";

import ShopsLoading from "./loading";

async function ShopsContent() {
  await requireRole("ADMIN");

  const data = await getShops();

  return <ShopsList shops={data.items} />;
}

export default function ShopsPage() {
  return (
    <Suspense fallback={<ShopsLoading />}>
      <ShopsContent />
    </Suspense>
  );
}