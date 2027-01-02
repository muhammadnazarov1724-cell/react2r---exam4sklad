import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/features/auth";
import { getShipment } from "@/features/shipments/queries";
import { formatDate, formatMoney, formatQuantity } from "@/shared/lib/format";
import { LedgerLoading } from "@/shared/ui/ledger-loading";


// Props

type Props = {
  params: Promise<{
    id: string;
  }>;
};

// Server component

async function Content({ params }: Props) {
  await requireRole("ADMIN");

  const { id } = await params;

  const data = await getShipment(id);

  return (
    <div className="space-y-5">
      {/* Back */}

      <Link href="/shipments" className="text-primary">
        ← Все накладные
      </Link>

      {/* Shipment header */}

      <section className="received-panel rounded-card p-6">
        <h1 className="section-title">Накладная {data.number}</h1>

        <p className="mt-3">
          {formatDate(data.createdAt)}
          {" · "}

          {data.type === "TRANSFER" ? "Магазин" : "Оптовик"}

          {" · "}

          {data.recipient.name}
        </p>
      </section>

      {/* Products */}

      <section className="divide-y divide-slate-100 rounded-card bg-white p-6">
        <h2 className="pb-4 text-xl font-bold">Позиций: {data.itemsCount}</h2>

        {data.items.map((item, index) => (
          <div
            key={index}
            className="flex flex-wrap items-center justify-between gap-4 py-4"
          >
            <div>
              <strong>{item.product.name}</strong>

              <p className="text-muted">
                {formatQuantity(item.quantity)}
                {" × "}
                {formatMoney(item.price)}
              </p>
            </div>

            <strong>{formatMoney(item.sum)}</strong>
          </div>
        ))}

        {/* Total */}

        <p className="pt-4 text-xl font-bold">
          Итого: {formatMoney(data.total)}
        </p>
      </section>

      {/* New transfer */}

      <Link
        href="/transfer"
        className="inline-block rounded-xl bg-primary px-5 py-3 text-white"
      >
        Новая передача
      </Link>
    </div>
  );
}

// Page

export default function ShipmentPage({ params }: Props) {
  return (
    <Suspense fallback={<LedgerLoading label="Загрузка накладной" />}>
      <Content params={params} />
    </Suspense>
  );
}
