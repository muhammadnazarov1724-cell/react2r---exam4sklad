import { Layers3, PackageOpen } from "lucide-react";

import { formatMoney, formatDate, formatQuantity } from "@/shared/lib/format";

import type { Batch } from "../schema";

type Props = {
  batches: Batch[];
};

export function ProductBatches({ batches }: Props) {
  return (
    <section className="rounded-card bg-white p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <Layers3 size={25} className="text-primary" />

        <h2 className="text-2xl font-bold">Партии товара</h2>

        <span className="rounded-xl bg-receipt px-3 py-1 text-sm font-bold text-primary">
          {batches.length}
        </span>
      </div>

      {batches.length === 0 ? (
        <div className="flex flex-col items-center py-10">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-background">
            <PackageOpen size={32} className="text-muted" />
          </div>

          <h3 className="mt-4 text-lg font-bold">Приходов пока нет</h3>

          <p className="mt-2 text-center text-muted">
            После первого прихода здесь появятся партии.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 text-left">
            <thead>
              <tr className="border-b border-slate-200 text-sm text-muted">
                <th className="pb-4 font-semibold">Партия</th>

                <th className="pb-4 font-semibold">Дата</th>

                <th className="pb-4 text-right font-semibold">Пришло</th>

                <th className="pb-4 text-right font-semibold">Осталось</th>

                <th className="pb-4 text-right font-semibold">Закупка</th>

                <th className="pb-4 text-right font-semibold">Себестоимость</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {batches.map((batch) => (
                <tr key={batch.id} className="transition hover:bg-slate-50">
                  <td className="py-5 font-bold text-primary">
                    {batch.number}
                  </td>

                  <td className="py-5 text-muted">{formatDate(batch.date)}</td>

                  <td className="py-5 text-right">
                    {formatQuantity(batch.quantity)}
                  </td>

                  <td className="py-5 text-right">
                    <span
                      className={`rounded-xl px-3 py-2 text-sm font-bold ${
                        batch.warehouseQty === 0
                          ? "bg-background text-muted"
                          : "bg-success text-green-900"
                      }`}
                    >
                      {formatQuantity(batch.warehouseQty)}
                    </span>
                  </td>

                  <td className="py-5 text-right">
                    {formatMoney(batch.purchasePrice)}
                  </td>

                  <td className="py-5 text-right font-bold">
                    {formatMoney(batch.unitCost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
