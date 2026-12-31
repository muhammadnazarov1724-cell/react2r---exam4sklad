import { Suspense } from "react";

import { requireRole } from "@/features/auth";

import { ReceiptForm } from "@/features/receipts";

import ReceiptsLoading from "../loading";

async function NewReceiptContent() {
  await requireRole("ADMIN");

  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Dushanbe",
  }).format(new Date());

  return <ReceiptForm today={today} />;
}

export default function NewReceiptPage() {
  return (
    <Suspense fallback={<ReceiptsLoading />}>
      <NewReceiptContent />
    </Suspense>
  );
}