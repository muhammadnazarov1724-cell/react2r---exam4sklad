import { Suspense } from "react";
import Link from "next/link";
import { z } from "zod";
import { getWholesaler } from "@/features/wholesalers/queries";
import { Controls } from "@/features/wholesalers/components/controls";
import { formatMoney, formatDate } from "@/shared/lib/format";
import { LedgerLoading } from "@/shared/ui/ledger-loading";

// Props

type Props = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Content

async function Content({ params, searchParams }: Props) {
  const { id } = await params;

  const query = await searchParams;

  const sc = z.uuid().safeParse(query.sc).data;

  const pc = z.uuid().safeParse(query.pc).data;

  const { person, shipments, payments } = await getWholesaler(id, sc, pc);

  const pathname = "/wholesalers/" + id;

  const panel = "space-y-4 rounded-card bg-white p-5";

  return (
    <div className="space-y-5">
      {/* Back */}

      <Link className="text-primary" href="/wholesalers">
        ← Оптовики
      </Link>

      {/* Wholesaler information */}

      <section className={panel}>
        <h1 className="section-title">{person.name}</h1>

        <p>
          {[person.phone, person.shopName, person.city, person.address]
            .filter(Boolean)
            .join(" · ")}
        </p>

        <p>
          Заказов: {person.ordersCount}
          {" · "}
          Отгружено: {formatMoney(person.shippedTotal)}
          {" · "}
          Оплачено: {formatMoney(person.paidTotal)}
        </p>

        {/* Debt */}

        <p className="rounded-xl bg-receipt p-4 text-xl font-bold text-primary">
          Долг {formatMoney(person.debt)}
        </p>

        {/* Buttons */}

        <Controls person={person} />
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Shipments */}

        <section className={panel}>
          <h2 className="text-xl font-bold">Накладные</h2>

          {!shipments.items.length && <p>Накладных пока нет</p>}

          {shipments.items.map((row) => (
            <Link
              key={row.id}
              className="flex justify-between gap-2 text-primary"
              href={"/shipments/" + row.id}
            >
              <span>
                {row.number}
                {" · "}
                {formatDate(row.createdAt)}
              </span>

              <strong>{formatMoney(row.total)}</strong>
            </Link>
          ))}

          {/* Shipments pagination */}

          <div className="flex gap-4 text-primary">
            {sc && (
              <Link
                href={{
                  pathname,
                  query: { pc },
                }}
              >
                В начало
              </Link>
            )}

            {shipments.nextCursor && (
              <Link
                href={{
                  pathname,
                  query: {
                    pc,
                    sc: shipments.nextCursor,
                  },
                }}
              >
                Далее →
              </Link>
            )}
          </div>
        </section>

        {/* Payments */}

        <section className={panel}>
          <h2 className="text-xl font-bold">Оплаты</h2>

          {!payments.items.length && <p>Оплат пока нет</p>}

          {payments.items.map((row) => (
            <p key={row.id} className="flex justify-between">
              {formatDate(row.createdAt)}

              <strong className="text-green-700">
                {formatMoney(row.amount)}
              </strong>
            </p>
          ))}

          {/* Payments pagination */}

          <div className="flex gap-4 text-primary">
            {pc && (
              <Link
                href={{
                  pathname,
                  query: { sc },
                }}
              >
                В начало
              </Link>
            )}

            {payments.nextCursor && (
              <Link
                href={{
                  pathname,
                  query: {
                    sc,
                    pc: payments.nextCursor,
                  },
                }}
              >
                Далее →
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

// Page

export default function Page(props: Props) {
  return (
    <Suspense fallback={<LedgerLoading label="Загрузка карточки" />}>
      <Content {...props} />
    </Suspense>
  );
}
