import { Suspense } from "react";

import { connection } from "next/server";

import { getCatalog } from "@/features/public-order/queries";

import { OrderForm } from "@/features/public-order/components/order-form";

import { LedgerLoading } from "@/shared/ui/ledger-loading";

// Metadata

export const metadata = {
  title: "Оптовый заказ | Склад Контроль",

  robots: {
    index: false,
    follow: false,
  },
};

// Props

type Props = {
  params: Promise<{
    token: string;
  }>;
};

// Server component

async function Content({ params }: Props) {
  await connection();

  const { token } = await params;

  const result = await getCatalog(token);

  // Link error

  if (!result.catalog) {
    return (
      <div className="rounded-card bg-white p-6">
        <h1 className="section-title">{result.problem}</h1>

        <p className="mt-3">Попросите продавца прислать новую ссылку.</p>
      </div>
    );
  }

  // Empty catalog

  if (!result.catalog.items.length) {
    return <p>В этом каталоге пока нет товаров.</p>;
  }

  // Order form

  return <OrderForm key={token} token={token} catalog={result.catalog} />;
}

// Page

export default function Page(props: Props) {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      {/* Brand */}

      <p className="text-xl font-extrabold">
        Склад <span className="text-primary">Контроль</span>
      </p>

      {/* Content */}

      <Suspense fallback={<LedgerLoading label="Загрузка каталога" />}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
