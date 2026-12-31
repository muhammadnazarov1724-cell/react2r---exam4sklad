import Image from "next/image";
import Link from "next/link";

import { ArrowLeft, Package, Truck, Plus, Wallet } from "lucide-react";

import { formatMoney, formatDate, formatQuantity } from "@/shared/lib/format";

import type { ReceiptDetails } from "../queries";

type Props = {
  receipt: ReceiptDetails;
};

export function ReceiptDetailsCard({ receipt }: Props) {
  const totalQuantity = receipt.batches.reduce(
    (sum, batch) => sum + batch.quantity,
    0,
  );

  return (
    <div className="receipt-document">
      <Link
        href="/receipts"
        className="inline-flex items-center gap-2 font-semibold text-muted hover:text-primary"
      >
        <ArrowLeft size={20} />
        Все приходы
      </Link>

      {/* Успешный приход */}

      <section className="received-panel rounded-card bg-success p-5 sm:p-8">
        <div className="flex items-center gap-4">
          <Image
            src="/warehouse/list.webp"
            alt=""
            width={58}
            height={72}
            unoptimized
          />

          <div>
            <h1 className="font-display text-2xl font-bold lg:text-3xl">
              Товар принят
            </h1>

            <p className="mt-2">
              {receipt.number} · {formatDate(receipt.date)}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div>
            <p>Позиций</p>

            <p className="mt-2 font-display text-2xl font-bold">
              {receipt.itemsCount}
            </p>
          </div>

          <div>
            <p>Количество</p>

            <p className="mt-2 font-display text-2xl font-bold">
              {formatQuantity(totalQuantity)}
            </p>
          </div>

          <div>
            <p>Всего потрачено</p>

            <p className="mt-2 font-display text-2xl font-bold">
              {formatMoney(receipt.total)}
            </p>
          </div>
        </div>
      </section>

      {/* Товары */}

      <section className="rounded-card bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <Package size={25} className="text-primary" />

          <h2 className="text-2xl font-bold">Принятые товары</h2>
        </div>

        <div className="space-y-4">
          {receipt.batches.map((batch) => (
            <Link
              key={batch.id}
              href={`/products/${batch.product.id}`}
              className="block rounded-2xl bg-background p-5 transition hover:bg-receipt/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{batch.product.name}</h3>

                  <p className="mt-1 text-sm text-muted">
                    Партия {batch.number}
                  </p>
                </div>

                <span className="rounded-xl bg-white px-4 py-2 font-bold">
                  {formatQuantity(batch.quantity)}
                </span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-muted">Закупка за 1 шт</p>

                  <p className="mt-1 font-bold">
                    {formatMoney(batch.purchasePrice)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Расходы за 1 шт</p>

                  <p className="mt-1 font-bold">
                    {formatMoney(batch.unitCost - batch.purchasePrice)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Обошлась за 1 шт</p>

                  <p className="mt-1 font-bold text-primary">
                    {formatMoney(batch.unitCost)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <aside className="space-y-4">
        <section className="rounded-card bg-white p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <Truck size={25} className="text-primary" />

            <h2 className="text-2xl font-bold">Дополнительные расходы</h2>
          </div>

          {receipt.expenses.length === 0 ? (
            <p className="text-muted">Дополнительных расходов нет</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {receipt.expenses.map((expense, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <p>{expense.name}</p>

                  <p className="font-bold">{formatMoney(expense.amount)}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Итоги */}

        <section className="rounded-card bg-primary p-6 text-white sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <Wallet size={25} />

            <h2 className="text-2xl font-bold">Итог прихода</h2>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between gap-4">
              <p>Закупка</p>

              <p className="font-bold">{formatMoney(receipt.purchaseTotal)}</p>
            </div>

            <div className="flex justify-between gap-4">
              <p>Доставка и расходы</p>

              <p className="font-bold">{formatMoney(receipt.expenseTotal)}</p>
            </div>

            <div className="flex flex-wrap justify-between gap-4 border-t border-white/30 pt-5">
              <p className="text-xl font-bold">Себестоимость</p>

              <p className="font-display text-2xl font-bold">
                {formatMoney(receipt.total)}
              </p>
            </div>
          </div>
        </section>
      </aside>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/transfer"
          className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-success font-bold transition hover:brightness-95"
        >
          <Truck size={22} />
          Отправить товар
        </Link>

        <Link
          href="/receipts/new"
          className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-receipt font-bold transition hover:brightness-95"
        >
          <Plus size={22} />
          Записать ещё
        </Link>

        <Link
          href="/"
          className="flex h-14 items-center justify-center rounded-2xl bg-white font-bold transition hover:bg-slate-100"
        >
          На главную
        </Link>
      </div>
    </div>
  );
}
