import { Suspense } from "react";

import { requireRole } from "@/features/auth";

import {
  getReceipts,
  ReceiptsList,
} from "@/features/receipts";

import ReceiptsLoading from "./loading";

async function ReceiptsContent() {
  await requireRole("ADMIN");

  const data = await getReceipts();

  return (
    <ReceiptsList
      key={data.items[0]?.id ?? "empty"}
      initialData={data}
    />
  );
}

export default function ReceiptsPage() {
  return (
    <Suspense fallback={<ReceiptsLoading />}>
      <ReceiptsContent />
    </Suspense>
  );
}