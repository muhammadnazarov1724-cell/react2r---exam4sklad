import { Package, Truck, Wallet, AlertTriangle } from "lucide-react";

import { formatMoney, formatQuantity, formatDate } from "@/shared/lib/format";

import type { Product } from "@/features/products";

import type { Expense } from "../schema";

import type { ReceiptCalculation } from "../lib/calculate-receipt";

type Props = {
  date: string;
  products: Record<string, Product>;
  expenses: Expense[];
  calculation: ReceiptCalculation;
};

export function ReceiptReview({
  date,
  products,
  expenses,
  calculation,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Проверьте — всё правильно?</h2>

        <p className="mt-2 text-muted">Дата прихода: {formatDate(date)}</p>
      </div>

      {/* Товары */}

      <section className="rounded-card bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <Package size={25} className="text-primary" />

          <h3 className="text-xl font-bold">Товары</h3>
        </div>

        <div className="space-y-4">
          {calculation.calculatedItems.map((item) => {
            const product = products[item.productId];

            return (
              <div
                key={item.productId}
                className="rounded-2xl bg-background p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h4 className="text-lg font-bold">{product?.name}</h4>

                    <p className="mt-1 text-muted">
                      {formatQuantity(item.quantity)}
                      {" × "}
                      {formatMoney(item.purchasePrice)}
                    </p>
                  </div>

                  <p className="text-xl font-bold">
                    {formatMoney(item.purchaseSum)}
                  </p>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
                  <div>
                    <p className="text-sm text-muted">Купили по</p>

                    <p className="mt-1 text-lg font-bold">
                      {formatMoney(item.purchasePrice)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted">Расходы за 1 шт</p>

                    <p className="mt-1 text-lg font-bold text-orange-600">
                      +{formatMoney(item.expensePerUnit)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted">Обошлась за 1 шт</p>

                    <p className="mt-1 font-display text-xl font-bold text-primary">
                      {formatMoney(item.unitCost)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Расходы */}

      <section className="rounded-card bg-white p-6">
        <div className="mb-5 flex items-center gap-3">
          <Truck size={25} className="text-primary" />

          <h3 className="text-xl font-bold">Дополнительные расходы</h3>
        </div>

        {expenses.length === 0 ? (
          <p className="text-muted">Дополнительных расходов нет</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {expenses.map((expense, index) => (
              <div key={index} className="flex justify-between gap-4 py-4">
                <p>{expense.name}</p>

                <p className="font-bold">{formatMoney(expense.amount)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Итог */}

      <section className="rounded-card bg-primary p-6 text-white sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <Wallet size={25} />

          <h3 className="text-2xl font-bold">Итог прихода</h3>
        </div>

        <div className="space-y-5">
          <div className="flex justify-between gap-4">
            <p>Позиций</p>

            <p className="font-bold">{calculation.calculatedItems.length}</p>
          </div>

          <div className="flex justify-between gap-4">
            <p>Количество</p>

            <p className="font-bold">
              {formatQuantity(calculation.totalQuantity)}
            </p>
          </div>

          <div className="flex justify-between gap-4">
            <p>Закупка</p>

            <p className="font-bold">
              {formatMoney(calculation.purchaseTotal)}
            </p>
          </div>

          <div className="flex justify-between gap-4">
            <p>Доставка и расходы</p>

            <p className="font-bold">
              +{formatMoney(calculation.expenseTotal)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/30 pt-6">
            <p className="text-xl font-bold">Всего потрачено</p>

            <p className="font-display text-3xl font-bold">
              {formatMoney(calculation.total)}
            </p>
          </div>
        </div>
      </section>

      {/* Предупреждение */}

      <div className="flex items-start gap-4 rounded-card bg-warning/25 p-5">
        <AlertTriangle size={25} className="shrink-0 text-amber-700" />

        <div>
          <p className="font-bold">Проверьте данные перед сохранением</p>

          <p className="mt-2 text-sm leading-relaxed">
            После сохранения изменить приход нельзя. Для каждого товара будет
            создана отдельная партия со своей себестоимостью.
          </p>
        </div>
      </div>
    </div>
  );
}
