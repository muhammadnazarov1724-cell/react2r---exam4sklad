"use client";

import { useState, useTransition } from "react";

import Link from "next/link";

import { Layers3, ChevronDown, LoaderCircle, CalendarDays } from "lucide-react";

import { formatMoney, formatQuantity, formatDate } from "@/shared/lib/format";

import { loadMoreBatches } from "../actions";

import type { BatchesListResponse } from "../queries";

import type { BatchFilters } from "../schema";

type Props = {
  initialData: BatchesListResponse;
  filters: BatchFilters;
};

const inputStyle =
  "mt-2 h-14 w-full rounded-2xl border border-slate-200 bg-background px-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10";

export function BatchesList({ initialData, filters }: Props) {
  const [batches, setBatches] = useState(initialData.items);

  const [cursor, setCursor] = useState(initialData.nextCursor);

  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();

  function handleLoadMore() {
    if (!cursor || isPending) return;

    startTransition(async () => {
      setError("");

      try {
        const result = await loadMoreBatches(filters, cursor);

        if (!result.success) {
          setError(result.message);
          return;
        }

        setBatches((prev) => [...prev, ...result.data.items]);

        setCursor(result.data.nextCursor);
      } catch {
        setError("Не удалось загрузить партии");
      }
    });
  }

  return (
    <div className="space-y-5">
      <p className="eyebrow">Движение товаров</p>

      <h1 className="section-title">Все партии</h1>

      {/* Навигация */}

      <div className="switcher">
        <Link
          href="/receipts"
          className="rounded-2xl bg-white px-5 py-3 font-semibold hover:bg-receipt"
        >
          Приходы
        </Link>

        <Link
          href="/batches"
          className="rounded-2xl bg-primary px-5 py-3 font-semibold text-white"
        >
          Все партии
        </Link>
      </div>

      {/* Фильтры */}

      <form
        action="/batches"
        method="get"
        className="period-filter rounded-card bg-white"
      >
        <div className="mb-5 flex items-center gap-3">
          <CalendarDays size={23} className="text-primary" />

          <h2 className="text-xl font-bold">Период</h2>
        </div>

        {filters.productId && (
          <input type="hidden" name="productId" value={filters.productId} />
        )}

        <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label htmlFor="from" className="font-semibold">
              С даты
            </label>

            <input
              id="from"
              name="from"
              type="date"
              min="2000-01-01"
              defaultValue={filters.from}
              className={inputStyle}
            />
          </div>

          <div>
            <label htmlFor="to" className="font-semibold">
              По дату
            </label>

            <input
              id="to"
              name="to"
              type="date"
              min="2000-01-01"
              defaultValue={filters.to}
              className={inputStyle}
            />
          </div>

          <button
            type="submit"
            className="h-14 cursor-pointer rounded-2xl bg-primary font-bold text-white hover:bg-blue-800"
          >
            Применить
          </button>

          <Link
            href="/batches"
            className="flex h-14 items-center justify-center rounded-2xl bg-background font-semibold hover:bg-slate-200"
          >
            Сбросить
          </Link>
        </div>
      </form>

      {/* Empty */}

      {batches.length === 0 && (
        <div className="rounded-card bg-white p-12 text-center">
          <Layers3 size={45} className="mx-auto text-primary" />

          <h2 className="mt-4 text-xl font-bold">Партии не найдены</h2>

          <p className="mt-2 text-muted">Попробуйте изменить период.</p>
        </div>
      )}

      {/* Batches */}

      <div className="ledger lots">
        {batches.length > 0 && (
          <div className="ledger-head" aria-hidden>
            <span>Партия</span>
            <span>Пришло</span>
            <span>Остаток</span>
            <span>Закупка</span>
            <span>Расход / шт.</span>
            <span>Себестоимость</span>
            <span>Статус</span>
          </div>
        )}
        {batches.map((batch) => (
          <Link
            key={batch.id}
            href={`/products/${batch.product.id}`}
            className="group ledger-row"
          >
            <div className="row-main">
              <div className="flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-receipt">
                  <Layers3 size={25} className="text-primary" />
                </div>

                <div>
                  <h2 className="text-lg font-bold">{batch.product.name}</h2>

                  <p className="mt-1 text-sm text-muted">
                    {batch.number}
                    {" · "}
                    {formatDate(batch.date)}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-xl px-4 py-2 font-semibold ${
                  batch.warehouseQty > 0
                    ? "bg-success text-green-900"
                    : "bg-background text-muted"
                }`}
              >
                {batch.warehouseQty > 0 ? "Есть на складе" : "Закончилась"}
              </span>
            </div>

            <div className="row-values">
              {" "}
              <div>
                <p className="text-sm text-muted">Пришло</p>

                <p className="mt-1 text-lg font-bold">
                  {formatQuantity(batch.quantity)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">Осталось на складе</p>

                <p className="mt-1 text-lg font-bold">
                  {formatQuantity(batch.warehouseQty)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">Закупка</p>

                <p className="mt-1 text-lg font-bold">
                  {formatMoney(batch.purchasePrice)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">Доп. расходы за шт.</p>

                <p className="mt-1 text-lg font-bold text-orange-600">
                  +{formatMoney(batch.unitCost - batch.purchasePrice)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted">Реальная цена</p>

                <p className="mt-1 text-lg font-bold text-primary">
                  {formatMoney(batch.unitCost)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-center text-error">
          {error}
        </p>
      )}

      {cursor && (
        <button
          type="button"
          disabled={isPending}
          onClick={handleLoadMore}
          className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white font-bold text-primary hover:bg-receipt disabled:opacity-50"
        >
          {isPending ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <ChevronDown />
          )}

          {isPending ? "Загружаем..." : error ? "Повторить" : "Загрузить ещё"}
        </button>
      )}
    </div>
  );
}
