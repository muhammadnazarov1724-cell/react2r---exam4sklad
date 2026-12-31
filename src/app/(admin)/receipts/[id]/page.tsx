import { Suspense } from "react";

import { notFound } from "next/navigation";

import { z } from "zod";

import { requireRole } from "@/features/auth";

import { getReceiptById, ReceiptDetailsCard } from "@/features/receipts";

import ReceiptsLoading from "../loading";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function ReceiptContent({ params }: Props) {
  await requireRole("ADMIN");

  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const receipt = await getReceiptById(id);

  return <ReceiptDetailsCard receipt={receipt} />;
}

export default function ReceiptPage({ params }: Props) {
  return (
    <Suspense fallback={<ReceiptsLoading />}>
      <ReceiptContent params={params} />
    </Suspense>
  );
}
