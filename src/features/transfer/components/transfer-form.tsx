"use client";

import { useState, useTransition } from "react";

import Link from "next/link";

import type { Product } from "@/features/products";

import type { Shop } from "@/features/shops/schema";

import { ReceiptProductSearch } from "@/features/receipts/components/receipt-product-search";

import { formatQuantity } from "@/shared/lib/format";

import { transferProducts } from "../actions";

// Types

type Row = {
  product: Product;
  qty: string;
  error?: string;
};

// Component

export function TransferForm({ shops }: { shops: Shop[] }) {
  const [shopId, setShopId] = useState("");

  const [rows, setRows] = useState<Row[]>([]);

  const [message, setMessage] = useState("");

  const [shopError, setShopError] = useState("");

  const [pending, startTransition] = useTransition();

  // Empty shops

  if (!shops.length) {
    return (
      <Link href="/shops" className="text-primary">
        Сначала создайте магазин →
      </Link>
    );
  }

  // Add product

  function add(product: Product) {
    setMessage("");

    setRows((prev) =>
      prev.some((row) => row.product.id === product.id) || prev.length >= 200
        ? prev
        : [
            ...prev,
            {
              product,
              qty: "1",
            },
          ],
    );
  }

  // Change quantity

  function change(id: string, qty: string) {
    setMessage("");

    setRows((prev) =>
      prev.map((row) =>
        row.product.id === id
          ? {
              ...row,
              qty,
              error: undefined,
            }
          : row,
      ),
    );
  }

  // Check quantity

  function problem(row: Row) {
    const n = Number(row.qty);

    if (!Number.isInteger(n) || n < 1 || n > 1000000) {
      return "Введите целое число от 1 до 1 000 000";
    }

    if (n > row.product.warehouseQty) {
      return "Есть только " + formatQuantity(row.product.warehouseQty);
    }

    return row.error;
  }

  // Disable submit

  const blocked =
    !shopId || !rows.length || rows.some((row) => Boolean(problem(row)));

  // Total quantity

  const total = rows.reduce((sum, row) => sum + Number(row.qty), 0);

  // Submit

  function submit() {
    if (blocked || pending) return;

    setMessage("");
    setShopError("");

    const items = rows.map((row) => ({
      productId: row.product.id,
      quantity: Number(row.qty),
    }));

    startTransition(async () => {
      const result = await transferProducts({
        shopId,
        items,
      });

      setMessage(result.message);

      setShopError(
        result.fields?.find((field) => field.path === "shopId")?.message ?? "",
      );

      setRows((prev) =>
        prev.map((row, index) => {
          const shortage = result.shortages?.find(
            (item) => item.productId === row.product.id,
          );

          const field = result.fields?.find(
            (item) => item.path === "items." + index + ".quantity",
          );

          return {
            ...row,

            product: shortage
              ? {
                  ...row.product,
                  warehouseQty: shortage.available,
                }
              : row.product,

            error: field?.message,
          };
        }),
      );
    });
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_300px]">
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        {/* Select shop */}

        <label className="block rounded-card bg-white p-5 font-bold">
          Магазин-получатель
          <select
            value={shopId}
            onChange={(e) => {
              setShopId(e.target.value);
              setShopError("");
              setMessage("");
            }}
            className="mt-3 h-12 w-full rounded-xl px-3"
          >
            <option value="">Выберите магазин</option>

            {shops.map((shop) => (
              <option key={shop.id} value={shop.id}>
                {shop.name}
              </option>
            ))}
          </select>
          {shopError && <span className="text-error">{shopError}</span>}
        </label>

        {/* Search products */}

        {rows.length < 200 && (
          <ReceiptProductSearch
            transferMode
            selectedIds={rows.map((row) => row.product.id)}
            onSelect={add}
          />
        )}

        {/* Empty state */}

        {!rows.length && (
          <p className="text-muted">Найдите товар по названию или коду</p>
        )}

        {/* Selected products */}

        {rows.map((row) => {
          const { product } = row;

          const error = problem(row);

          return (
            <article key={product.id} className="rounded-card bg-white p-5">
              <div className="flex justify-between gap-4">
                <strong>{product.name}</strong>

                <button
                  type="button"
                  className="text-error"
                  onClick={() => {
                    setRows((prev) =>
                      prev.filter((item) => item.product.id !== product.id),
                    );

                    setMessage("");
                  }}
                >
                  Убрать
                </button>
              </div>

              {/* Stock */}

              <p className="my-2 text-sm text-muted">
                {product.code}
                {" · "}
                На складе {formatQuantity(product.warehouseQty)}
              </p>

              {/* Quantity */}

              <label>
                Количество
                <input
                  type="number"
                  min={1}
                  max={Math.min(product.warehouseQty, 1000000)}
                  step={1}
                  value={row.qty}
                  aria-invalid={!!error}
                  onChange={(e) => change(product.id, e.target.value)}
                  className="mt-2 block h-12 w-full rounded-xl px-3"
                />
              </label>

              {/* Row error */}

              {error && (
                <p role="alert" className="mt-2 text-error">
                  {error}
                </p>
              )}
            </article>
          );
        })}
      </fieldset>

      {/* Summary */}

      <aside className="rounded-card bg-white p-5 xl:sticky xl:top-6">
        <h2 className="text-xl font-bold">Итог передачи</h2>

        <p className="my-3">Позиций: {rows.length}</p>

        <p>
          Количество:{" "}
          {rows.some((row) => problem(row)) ? "—" : formatQuantity(total)}
        </p>

        {/* Server error */}

        {message && (
          <p role="alert" className="mt-3 text-error">
            {message}
          </p>
        )}

        {/* Submit button */}

        <button
          type="button"
          disabled={blocked || pending}
          onClick={submit}
          className="mt-5 h-12 w-full rounded-xl bg-primary font-bold text-white disabled:opacity-50"
        >
          {pending ? "Отправляем…" : message ? "Повторить" : "Отправить товар"}
        </button>
      </aside>
    </div>
  );
}
