import Link from "next/link";

import { formatMoney, formatQuantity } from "@/shared/lib/format";

import type { TopProduct } from "../schema";

type Props = {
  products: TopProduct[];
};

export function TopProducts({ products }: Props) {
  return (
    <section className="rounded-card bg-white p-6">
      <h2 className="mb-5 text-xl font-bold">Топ товаров</h2>

      {products.length === 0 ? (
        <p className="py-12 text-center text-muted">Продаж пока нет</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {products.map((item, index) => (
            <Link
              key={item.product.id}
              href={`/products/${item.product.id}`}
              className="flex items-center justify-between gap-3 py-4 transition hover:text-primary"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background font-bold">
                  {index + 1}
                </span>

                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.product.name}</p>

                  <p className="mt-1 text-sm text-muted">
                    {formatQuantity(item.quantity)}
                  </p>
                </div>
              </div>

              <p className="shrink-0 font-bold">{formatMoney(item.sum)}</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
