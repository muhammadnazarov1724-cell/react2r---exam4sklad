import { Suspense } from "react";

import Link from "next/link";

import { z } from "zod";

import { requireRole } from "@/features/auth";

import { getBatches, BatchesList } from "@/features/receipts";

import BatchesLoading from "./loading";

type Props = {
  searchParams: Promise<{
    productId?: string;
    from?: string;
    to?: string;
  }>;
};

async function BatchesContent({ searchParams }: Props) {
  await requireRole("ADMIN");

  const params = await searchParams;

  const filtersSchema = z.object({
    productId: z.uuid().optional(),

    from: z.iso
      .date()
      .refine((date) => date >= "2000-01-01")
      .optional(),

    to: z.iso
      .date()
      .refine((date) => date >= "2000-01-01")
      .optional(),
  });

  const result = filtersSchema.safeParse({
    productId: params.productId || undefined,
    from: params.from || undefined,
    to: params.to || undefined,
  });

  if (
    !result.success ||
    (result.data.from && result.data.to && result.data.from > result.data.to)
  ) {
    return (
      <div className="mx-auto max-w-lg rounded-card bg-white p-8 text-center">
        <h2 className="text-xl font-bold">Проверьте параметры фильтра</h2>

        <p className="mt-3 text-muted">
          Дата начала должна быть раньше даты окончания или совпадать с ней.
        </p>

        <Link
          href="/batches"
          className="mt-6 flex h-14 items-center justify-center rounded-2xl bg-primary font-bold text-white"
        >
          Сбросить фильтры
        </Link>
      </div>
    );
  }

  const filters = result.data;

  const data = await getBatches(filters);

  return (
    <BatchesList
      key={JSON.stringify(filters)}
      initialData={data}
      filters={filters}
    />
  );
}

export default function BatchesPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<BatchesLoading />}>
      <BatchesContent searchParams={searchParams} />
    </Suspense>
  );
}
