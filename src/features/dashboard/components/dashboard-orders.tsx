import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { formatMoney, formatDate } from "@/shared/lib/format";

import type { DashboardOrder } from "../schema";

type Props = {
  orders: DashboardOrder[];
};

export function DashboardOrders({ orders }: Props) {
  return (
    <section className="rounded-card bg-white p-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Новые заказы</h2>

        <Link
          href="/orders"
          className="flex items-center gap-2 text-sm font-semibold text-primary"
        >
          Все заказы
          <ArrowRight size={20} />
        </Link>
      </div>

      {orders.length === 0 ? (
        <p className="py-8 text-center text-muted">Новых заказов пока нет</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-receipt font-bold text-primary">
                  {order.contactName
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase()}
                </div>

                <div>
                  <p className="text-sm text-muted">
                    {order.number} · {formatDate(order.createdAt)}
                  </p>

                  <p className="mt-1 font-semibold">{order.contactName}</p>

                  <p className="text-sm text-muted">
                    Позиций: {order.itemsCount} · {formatMoney(order.total)}
                  </p>
                </div>
              </div>

              <Link
                href={`/orders/${order.id}`}
                className="rounded-xl bg-receipt/70 px-3 py-2 text-sm font-bold text-primary transition hover:bg-receipt"
              >
                Смотреть
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
