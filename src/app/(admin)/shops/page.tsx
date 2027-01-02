import { Suspense } from "react";
import { requireRole } from "@/features/auth";
import { getShops, ShopsList } from "@/features/shops";
import { getCashiers } from "@/features/shops/queries";
import { CashiersList } from "@/features/shops/components/cashiers-list";
import ShopsLoading from "./loading";

async function ShopsContent() {
  await requireRole("ADMIN");

  const [data, cashiers] = await Promise.all([getShops(), getCashiers()]);

  return (
    <>
      <ShopsList shops={data.items} />

      <CashiersList shops={data.items} cashiers={cashiers.items} />
    </>
  );
}

export default function ShopsPage() {
  return (
    <Suspense fallback={<ShopsLoading />}>
      <ShopsContent />
    </Suspense>
  );
}
