import { Suspense } from "react";

import { requireRole } from "@/features/auth";

import { getShops } from "@/features/shops";

import { TransferForm } from "@/features/transfer/components/transfer-form";

import { LedgerLoading } from "@/shared/ui/ledger-loading";

// Server component

async function Content() {
  await requireRole("ADMIN");

  const data = await getShops();

  return <TransferForm shops={data.items} />;
}

// Page

export default function TransferPage() {
  return (
    <div className="space-y-5">
      <p className="eyebrow">Движение товаров</p>

      <h1 className="section-title">Выход со склада</h1>

      <Suspense fallback={<LedgerLoading label="Загрузка магазинов" />}>
        <Content />
      </Suspense>
    </div>
  );
}
