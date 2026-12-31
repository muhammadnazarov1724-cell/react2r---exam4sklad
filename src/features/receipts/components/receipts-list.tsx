"use client";

import { useState, useTransition } from "react";

import Link from "next/link";

import {
  ArrowRight,
  PackagePlus,
  ChevronDown,
  LoaderCircle,
  PackageOpen,
  Plus,
} from "lucide-react";

import { formatMoney, formatDate } from "@/shared/lib/format";

import { loadMoreReceipts } from "../actions";

import type { ReceiptsListResponse } from "../schema";

type Props = {
  initialData: ReceiptsListResponse;
};

export function ReceiptsList({ initialData }: Props) {
  const [receipts, setReceipts] = useState(initialData.items);

  const [cursor, setCursor] = useState(initialData.nextCursor);

  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();

  function handleLoadMore() {
    if (!cursor || isPending) return;

    startTransition(async () => {
      setError("");

      try {
        const result = await loadMoreReceipts(cursor);

        if (!result.success) {
          setError(result.message);
          return;
        }

        setReceipts((prev) => [...prev, ...result.data.items]);

        setCursor(result.data.nextCursor);
      } catch {
        setError("Не удалось загрузить приходы");
      }
    });
  }

  return (
    <div className="space-y-5">
      <p className="eyebrow">Движение товаров</p>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="section-title">Приходы</h1>

        <Link
          href="/receipts/new"
          className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-6 font-bold text-white transition hover:bg-blue-800"
        >
          <Plus size={22} />
          Новый приход
        </Link>
      </div>

      {/* Навигация */}

      <div className="switcher">
        <Link
          href="/receipts"
          className="rounded-2xl bg-primary px-5 py-3 font-semibold text-white"
        >
          Приходы
        </Link>

        <Link
          href="/batches"
          className="rounded-2xl bg-white px-5 py-3 font-semibold hover:bg-receipt"
        >
          Все партии
        </Link>
      </div>

      {/* Пустое состояние */}

      {receipts.length === 0 && (
        <div className="rounded-card bg-white p-14 text-center">
          <PackageOpen size={48} className="mx-auto text-primary" />

          <h2 className="mt-5 text-2xl font-bold">Приходов пока нет</h2>

          <p className="mt-3 text-muted">Оформите первое поступление товара.</p>
        </div>
      )}

      {/* Список */}

      <div className="ledger deliveries">
        {receipts.length > 0 && (
          <div className="ledger-head" aria-hidden>
            <span>Приход</span>
            <span>Закупка</span>
            <span>Расходы</span>
            <span>Всего</span>
          </div>
        )}
        {receipts.map((receipt) => (
          <Link
            key={receipt.id}
            href={`/receipts/${receipt.id}`}
            className="group ledger-row"
          >
            <div className="row-main">
              <div className="flex items-center gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-receipt">
                  <PackagePlus size={30} className="text-primary" />
                </div>

                <div>
                  <h2 className="text-xl font-bold">{receipt.number}</h2>

                  <p className="mt-1 text-sm text-muted">
                    {formatDate(receipt.date)}
                    {" · "}
                    Позиций: {receipt.itemsCount}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <p className="font-display text-xl font-bold">
                  {formatMoney(receipt.total)}
                </p>

                <ArrowRight
                  size={22}
                  className="text-primary transition group-hover:translate-x-1"
                />
              </div>
            </div>

            <div className="row-values">
              <p className="text-muted">
                <span className="row-label">Закупка </span>
                <span className="font-bold text-ink">
                  {formatMoney(receipt.purchaseTotal)}
                </span>
              </p>

              <p className="text-muted">
                <span className="row-label">Расходы </span>
                <span className="font-bold text-ink">
                  {formatMoney(receipt.expenseTotal)}
                </span>
              </p>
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
